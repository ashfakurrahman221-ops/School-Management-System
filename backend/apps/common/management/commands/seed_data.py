from decimal import Decimal
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.db import transaction
from apps.schools.models import School
from apps.academics.models import AcademicYear, ClassRoom, Section, Subject
from apps.authentication.models import UserProfile
from apps.staff.models import StaffProfile
from apps.students.models import StudentProfile, StudentEnrollment
from apps.finance.models import FeeHead, FeeInvoice
from apps.notifications.models import Notice
from apps.exams.models import ExamTerm

User = get_user_model()

class Command(BaseCommand):
    help = 'Seeds initial demonstration data for Bangladesh School ERP (Classes 1-10, all 7 roles, NCTB subjects)'

    def handle(self, *args, **kwargs):
        self.stdout.write("Starting database seeding...")

        with transaction.atomic():
            # 1. School
            school, _ = School.objects.get_or_create(
                code='DMHS-108254',
                defaults={
                    'name_en': 'Dhaka Model High School & College',
                    'name_bn': 'ঢাকা মডেল হাই স্কুল অ্যান্ড কলেজ',
                    'eiin_number': '108254',
                    'board': 'DHAKA',
                    'established_year': 1995,
                    'email': 'info@dhakamodel.edu.bd',
                    'phone': '01711223344',
                    'address': 'Dhanmondi, Dhaka-1205, Bangladesh',
                    'currency_symbol': '৳',
                    'is_active': True
                }
            )

            # 2. Academic Year
            year_2026, _ = AcademicYear.objects.get_or_create(
                school=school,
                name='2026',
                defaults={
                    'start_date': '2026-01-01',
                    'end_date': '2026-12-31',
                    'is_current': True
                }
            )

            # 3. Classrooms (Class 1 to 10)
            classes_meta = [
                (1, 'Class 1', '১ম শ্রেণি', 'PRIMARY'),
                (2, 'Class 2', '২য় শ্রেণি', 'PRIMARY'),
                (3, 'Class 3', '৩য় শ্রেণি', 'PRIMARY'),
                (4, 'Class 4', '৪র্থ শ্রেণি', 'PRIMARY'),
                (5, 'Class 5', '৫ম শ্রেণি', 'PRIMARY'),
                (6, 'Class 6', '৬ষ্ঠ শ্রেণি', 'JUNIOR'),
                (7, 'Class 7', '৭ম শ্রেণি', 'JUNIOR'),
                (8, 'Class 8', '৮ম শ্রেণি', 'JUNIOR'),
                (9, 'Class 9', '৯ম শ্রেণি', 'SECONDARY_SSC'),
                (10, 'Class 10', '১০ম শ্রেণি', 'SECONDARY_SSC'),
            ]
            classrooms = {}
            for grade, name_en, name_bn, stage in classes_meta:
                c, _ = ClassRoom.objects.get_or_create(
                    school=school,
                    grade_level=grade,
                    defaults={'name_en': name_en, 'name_bn': name_bn, 'stage': stage}
                )
                classrooms[grade] = c

            # 4. Sections for Class 10
            sec_padma, _ = Section.objects.get_or_create(
                school=school,
                classroom=classrooms[10],
                name='Padma',
                defaults={'shift': 'MORNING', 'medium': 'BANGLA_MEDIUM', 'academic_group': 'SCIENCE', 'room_number': '301'}
            )
            Section.objects.get_or_create(
                school=school,
                classroom=classrooms[10],
                name='Meghna',
                defaults={'shift': 'DAY', 'medium': 'BANGLA_MEDIUM', 'academic_group': 'BUSINESS_STUDIES', 'room_number': '302'}
            )

            # 5. NCTB Subjects for Class 10
            nctb_subjects = [
                ('101', 'Bangla 1st Paper', 'বাংলা ১ম পত্র', 100, 70, 30, 0, False),
                ('102', 'Bangla 2nd Paper', 'বাংলা ২য় পত্র', 100, 70, 30, 0, False),
                ('107', 'English 1st Paper', 'ইংরেজি ১ম পত্র', 100, 100, 0, 0, False),
                ('109', 'Mathematics', 'সাধারণ গণিত', 100, 70, 30, 0, False),
                ('136', 'Physics', 'পদার্থবিজ্ঞান', 100, 50, 25, 25, True),
                ('137', 'Chemistry', 'রসায়ন', 100, 50, 25, 25, True),
                ('154', 'Information & Communication Tech (ICT)', 'তথ্য ও যোগাযোগ প্রযুক্তি', 50, 25, 25, 0, False),
            ]
            for code, s_en, s_bn, total, cq, mcq, prac, has_p in nctb_subjects:
                Subject.objects.get_or_create(
                    school=school,
                    classroom=classrooms[10],
                    code=code,
                    defaults={
                        'name_en': s_en,
                        'name_bn': s_bn,
                        'total_marks': total,
                        'cq_marks': cq,
                        'mcq_marks': mcq,
                        'practical_marks': prac,
                        'has_practical': has_p,
                        'pass_marks': 33
                    }
                )

            # 6. Users (All 7 Roles)
            # 6.1 Super Admin
            if not User.objects.filter(username='superadmin').exists():
                u_super = User.objects.create_superuser(
                    username='superadmin',
                    email='superadmin@edumanage.bd',
                    password='SuperAdmin@123',
                    first_name='System',
                    last_name='SuperAdmin'
                )
                UserProfile.objects.create(user=u_super, gender='MALE')

            # 6.2 School Admin (Headmaster)
            if not User.objects.filter(username='headmaster').exists():
                u_head = User.objects.create_user(
                    username='headmaster',
                    email='headmaster@dhakamodel.edu.bd',
                    password='Headmaster@123',
                    role='SCHOOL_ADMIN',
                    school=school,
                    first_name='Matiur',
                    last_name='Rahman',
                    bangla_name='মতিউর রহমান',
                    phone='01711001100'
                )
                UserProfile.objects.create(user=u_head, gender='MALE', district='Dhaka')
                StaffProfile.objects.create(
                    school=school,
                    user=u_head,
                    employee_id='EMP-001',
                    designation='HEADMASTER',
                    department='Administration',
                    basic_salary=Decimal('65000.00'),
                    status='ACTIVE'
                )

            # 6.3 Teacher
            if not User.objects.filter(username='teacher_rahim').exists():
                u_teacher = User.objects.create_user(
                    username='teacher_rahim',
                    email='rahim@dhakamodel.edu.bd',
                    password='Teacher@123',
                    role='TEACHER',
                    school=school,
                    first_name='Abdur',
                    last_name='Rahim',
                    bangla_name='আব্দুর রহিম',
                    phone='01811223344'
                )
                UserProfile.objects.create(user=u_teacher, gender='MALE', blood_group='B+')
                t_profile = StaffProfile.objects.create(
                    school=school,
                    user=u_teacher,
                    employee_id='EMP-002',
                    designation='SENIOR_TEACHER',
                    department='Science',
                    basic_salary=Decimal('42000.00'),
                    status='ACTIVE'
                )
                sec_padma.class_teacher = t_profile
                sec_padma.save()

            # 6.4 Parent
            parent_kamal = None
            if not User.objects.filter(username='parent_kamal').exists():
                parent_kamal = User.objects.create_user(
                    username='parent_kamal',
                    email='kamal@gmail.com',
                    password='Parent@123',
                    role='PARENT',
                    school=school,
                    first_name='Kamal',
                    last_name='Ahmed',
                    bangla_name='কামাল আহমেদ',
                    phone='01911334455'
                )
                UserProfile.objects.create(user=parent_kamal, gender='MALE', emergency_contact_phone='01911334455')
            else:
                parent_kamal = User.objects.get(username='parent_kamal')

            # 6.5 Student
            if not User.objects.filter(username='student_tanvir').exists():
                u_student = User.objects.create_user(
                    username='student_tanvir',
                    email='tanvir@dhakamodel.edu.bd',
                    password='Student@123',
                    role='STUDENT',
                    school=school,
                    first_name='Tanvir',
                    last_name='Ahmed',
                    bangla_name='তানভীর আহমেদ',
                    phone='01799887766'
                )
                UserProfile.objects.create(
                    user=u_student,
                    nid_or_birth_cert='20092692512001234',
                    gender='MALE',
                    blood_group='A+',
                    religion='ISLAM',
                    present_address='House 42, Road 9A, Dhanmondi, Dhaka'
                )
                std_prof = StudentProfile.objects.create(
                    school=school,
                    user=u_student,
                    admission_number='ADM-2026-001',
                    board_registration_no='2115689423',
                    father_name_en='Kamal Ahmed',
                    father_name_bn='কামাল আহমেদ',
                    mother_name_en='Salma Begum',
                    mother_name_bn='সালমা বেগম',
                    guardian_user=parent_kamal,
                    status='ACTIVE'
                )
                StudentEnrollment.objects.create(
                    school=school,
                    student=std_prof,
                    academic_year=year_2026,
                    section=sec_padma,
                    roll_number=1,
                    is_active=True
                )

            # 6.6 Accountant
            if not User.objects.filter(username='accountant_kabir').exists():
                u_acc = User.objects.create_user(
                    username='accountant_kabir',
                    email='accounts@dhakamodel.edu.bd',
                    password='Accountant@123',
                    role='ACCOUNTANT',
                    school=school,
                    first_name='Humayun',
                    last_name='Kabir',
                    bangla_name='হুমায়ূন কবীর'
                )
                UserProfile.objects.create(user=u_acc, gender='MALE')
                StaffProfile.objects.create(
                    school=school,
                    user=u_acc,
                    employee_id='EMP-003',
                    designation='ACCOUNTANT',
                    basic_salary=Decimal('35000.00'),
                    status='ACTIVE'
                )

            # 6.7 Librarian
            if not User.objects.filter(username='librarian_nasima').exists():
                u_lib = User.objects.create_user(
                    username='librarian_nasima',
                    email='library@dhakamodel.edu.bd',
                    password='Librarian@123',
                    role='LIBRARIAN',
                    school=school,
                    first_name='Nasima',
                    last_name='Khatun',
                    bangla_name='নাসিমা খাতুন'
                )
                UserProfile.objects.create(user=u_lib, gender='FEMALE')
                StaffProfile.objects.create(
                    school=school,
                    user=u_lib,
                    employee_id='EMP-004',
                    designation='LIBRARIAN',
                    basic_salary=Decimal('30000.00'),
                    status='ACTIVE'
                )

            # 7. Fee Heads & Sample Invoice
            f_tuition, _ = FeeHead.objects.get_or_create(
                school=school,
                code='TUITION',
                defaults={'name': 'Monthly Tuition Fee (মাসিক বেতন)', 'default_amount': Decimal('1200.00'), 'is_recurring': True}
            )
            FeeHead.objects.get_or_create(
                school=school,
                code='EXAM',
                defaults={'name': 'Examination Fee (পরীক্ষা ফি)', 'default_amount': Decimal('500.00'), 'is_recurring': False}
            )

            # 8. Exam Term
            ExamTerm.objects.get_or_create(
                school=school,
                academic_year=year_2026,
                name='অর্ধ-বার্ষিক পরীক্ষা ২০২৬',
                defaults={
                    'exam_type': 'HALF_YEARLY',
                    'start_date': '2026-06-15',
                    'end_date': '2026-06-30',
                    'is_published': True
                }
            )

            # 9. Notice
            Notice.objects.get_or_create(
                school=school,
                title='নববর্ষ ও রমজানের ছুটির নোটিশ',
                defaults={
                    'content': 'সকল শিক্ষার্থী ও অভিভাবকদের অবগতির জন্য জানানো যাচ্ছে যে, আগামী রবিবার থেকে বিদ্যালয় বন্ধ থাকবে।',
                    'target_role': 'ALL',
                    'is_published': True
                }
            )

        self.stdout.write(self.style.SUCCESS("Demo database successfully seeded!"))
        self.stdout.write(self.style.SUCCESS("All 7 user roles created with credentials:"))
        self.stdout.write(" - Super Admin: superadmin / SuperAdmin@123")
        self.stdout.write(" - School Admin: headmaster / Headmaster@123")
        self.stdout.write(" - Teacher: teacher_rahim / Teacher@123")
        self.stdout.write(" - Student: student_tanvir / Student@123")
        self.stdout.write(" - Parent: parent_kamal / Parent@123")
        self.stdout.write(" - Accountant: accountant_kabir / Accountant@123")
        self.stdout.write(" - Librarian: librarian_nasima / Librarian@123")
