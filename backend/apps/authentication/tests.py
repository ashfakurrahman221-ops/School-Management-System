from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from apps.schools.models import School

User = get_user_model()

class AuthenticationTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.school = School.objects.create(
            code='DHS-001',
            name_en='Dhaka High School',
            name_bn='ঢাকা উচ্চ বিদ্যালয়',
            eiin_number='108234',
            board='DHAKA'
        )
        self.admin_user = User.objects.create_user(
            username='headmaster',
            email='headmaster@dhaka-high.edu.bd',
            password='AdminPassword123!',
            role='SCHOOL_ADMIN',
            school=self.school,
            first_name='Matiur',
            last_name='Rahman'
        )

    def test_user_creation_and_roles(self):
        self.assertEqual(self.admin_user.role, 'SCHOOL_ADMIN')
        self.assertTrue(self.admin_user.check_password('AdminPassword123!'))
        self.assertEqual(self.admin_user.school, self.school)

    def test_jwt_login_successful(self):
        response = self.client.post('/api/v1/auth/login/', {
            'username': 'headmaster',
            'password': 'AdminPassword123!'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
        self.assertIn('user', response.data)
        self.assertEqual(response.data['user']['role'], 'SCHOOL_ADMIN')
        self.assertEqual(response.data['user']['school_name'], 'Dhaka High School')

    def test_jwt_login_invalid_password(self):
        response = self.client.post('/api/v1/auth/login/', {
            'username': 'headmaster',
            'password': 'WrongPassword!'
        })
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_me_endpoint_authenticated(self):
        login_res = self.client.post('/api/v1/auth/login/', {
            'username': 'headmaster',
            'password': 'AdminPassword123!'
        })
        token = login_res.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

        me_res = self.client.get('/api/v1/auth/me/')
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.data['username'], 'headmaster')
        self.assertEqual(me_res.data['email'], 'headmaster@dhaka-high.edu.bd')

    def test_me_endpoint_unauthenticated(self):
        response = self.client.get('/api/v1/auth/me/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
