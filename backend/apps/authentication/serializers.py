from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from apps.authentication.models import UserProfile
from apps.schools.models import School

User = get_user_model()

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Custom JWT serializer that injects user role, school, and profile into JWT payload.
    Supports login via username, email, or phone number."""
    username = serializers.CharField(required=False)
    email = serializers.CharField(required=False)

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['username'] = user.username
        token['email'] = user.email
        token['role'] = user.role
        token['full_name'] = user.get_full_name
        token['bangla_name'] = user.bangla_name
        token['school_id'] = str(user.school_id) if user.school_id else None
        return token

    def validate(self, attrs):
        identifier = attrs.get('username') or attrs.get('email') or attrs.get('phone')
        if not identifier:
            raise serializers.ValidationError({"detail": "Username, email, or phone is required."})

        # Lookup user by username, email, or phone
        try:
            if '@' in identifier:
                user = User.objects.filter(email__iexact=identifier).first()
            elif identifier.isdigit() or identifier.startswith('+'):
                user = User.objects.filter(phone=identifier).first() or User.objects.filter(username__iexact=identifier).first()
            else:
                user = User.objects.filter(username__iexact=identifier).first() or User.objects.filter(email__iexact=identifier).first()

            if user:
                attrs[self.username_field] = user.username
            else:
                attrs[self.username_field] = identifier
        except Exception:
            attrs[self.username_field] = identifier

        data = super().validate(attrs)
        data['user'] = {
            'id': str(self.user.id),
            'username': self.user.username,
            'email': self.user.email,
            'role': self.user.role,
            'role_display': self.user.get_role_display(),
            'first_name': self.user.first_name,
            'last_name': self.user.last_name,
            'bangla_name': self.user.bangla_name,
            'school_id': str(self.user.school_id) if self.user.school_id else None,
            'school_name': self.user.school.name_en if self.user.school else None,
            'avatar': self.user.avatar.url if self.user.avatar else None,
        }
        return data


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = [
            'id', 'nid_or_birth_cert', 'gender', 'blood_group',
            'religion', 'present_address', 'permanent_address',
            'district', 'emergency_contact_name', 'emergency_contact_phone',
            'created_at', 'updated_at'
        ]


class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)
    school_name = serializers.CharField(source='school.name_en', read_only=True)
    role_display = serializers.CharField(source='get_role_display', read_only=True)

    class Meta:
        model = User
        fields = [
            'id', 'school', 'school_name', 'username', 'email', 'phone',
            'role', 'role_display', 'first_name', 'last_name', 'bangla_name',
            'avatar', 'is_active', 'profile', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    profile_data = serializers.DictField(write_only=True, required=False)

    class Meta:
        model = User
        fields = [
            'id', 'school', 'username', 'email', 'phone', 'role',
            'first_name', 'last_name', 'bangla_name', 'password', 'profile_data'
        ]

    def create(self, validated_data):
        profile_data = validated_data.pop('profile_data', {})
        password = validated_data.pop('password')
        user = User.objects.create_user(password=password, **validated_data)
        UserProfile.objects.create(user=user, **profile_data)
        return user


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, validators=[validate_password])
    confirm_password = serializers.CharField(required=True)

    def validate(self, attrs):
        if attrs['new_password'] != attrs['confirm_password']:
            raise serializers.ValidationError({"confirm_password": "New passwords do not match."})
        return attrs
