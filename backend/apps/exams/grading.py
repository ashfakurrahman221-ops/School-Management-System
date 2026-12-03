from decimal import Decimal

def calculate_bangladesh_grade(obtained_marks, total_marks=100):
    """
    Computes Letter Grade and Grade Point (GPA 5.0 scale)
    as standardized by the Ministry of Education & Secondary/Higher Secondary Education Boards, Bangladesh.
    """
    if total_marks <= 0:
        return 'F', Decimal('0.00'), False

    percentage = (Decimal(str(obtained_marks)) / Decimal(str(total_marks))) * Decimal('100')

    if percentage >= Decimal('80.00'):
        return 'A+', Decimal('5.00'), True
    elif percentage >= Decimal('70.00'):
        return 'A', Decimal('4.00'), True
    elif percentage >= Decimal('60.00'):
        return 'A-', Decimal('3.50'), True
    elif percentage >= Decimal('50.00'):
        return 'B', Decimal('3.00'), True
    elif percentage >= Decimal('40.00'):
        return 'C', Decimal('2.00'), True
    elif percentage >= Decimal('33.00'):
        return 'D', Decimal('1.00'), True
    else:
        return 'F', Decimal('0.00'), False


def calculate_overall_gpa(marks_entries):
    """
    Given a list or queryset of MarkEntry objects for a student,
    computes:
    - total_obtained
    - overall_grade_point (GPA)
    - overall_letter_grade
    - passed status
    - failed_subject_count
    """
    if not marks_entries:
        return {
            'total_obtained': Decimal('0.00'),
            'gpa': Decimal('0.00'),
            'letter_grade': 'F',
            'is_passed': False,
            'failed_subject_count': 0
        }

    total_obtained = Decimal('0.00')
    total_gp = Decimal('0.00')
    compulsory_count = 0
    failed_count = 0

    for entry in marks_entries:
        total_obtained += Decimal(str(entry.total_obtained))
        gp = Decimal(str(entry.grade_point))
        
        # Check if subject is 4th/optional subject
        is_optional = getattr(entry.subject, 'academic_group', '') == 'OPTIONAL'

        if not is_optional:
            compulsory_count += 1
            total_gp += gp
            if gp == Decimal('0.00'):
                failed_count += 1
        else:
            # 4th subject benefit in Bangladesh SSC:
            # Any point above 2.00 is added to cumulative total GP
            bonus_gp = max(Decimal('0.00'), gp - Decimal('2.00'))
            total_gp += bonus_gp

    if failed_count > 0 or compulsory_count == 0:
        overall_gpa = Decimal('0.00')
        letter_grade = 'F'
        is_passed = False
    else:
        calculated_gpa = total_gp / Decimal(str(compulsory_count))
        # Cap at 5.00
        overall_gpa = min(Decimal('5.00'), calculated_gpa.quantize(Decimal('0.01')))
        is_passed = True
        if overall_gpa >= Decimal('5.00'):
            letter_grade = 'A+'
        elif overall_gpa >= Decimal('4.00'):
            letter_grade = 'A'
        elif overall_gpa >= Decimal('3.50'):
            letter_grade = 'A-'
        elif overall_gpa >= Decimal('3.00'):
            letter_grade = 'B'
        elif overall_gpa >= Decimal('2.00'):
            letter_grade = 'C'
        elif overall_gpa >= Decimal('1.00'):
            letter_grade = 'D'
        else:
            letter_grade = 'F'
            is_passed = False

    return {
        'total_obtained': float(total_obtained),
        'gpa': float(overall_gpa),
        'letter_grade': letter_grade,
        'is_passed': is_passed,
        'failed_subject_count': failed_count
    }
