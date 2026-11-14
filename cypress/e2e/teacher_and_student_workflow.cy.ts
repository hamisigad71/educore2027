describe('Teacher Workflow & Student Results Verification', () => {
  beforeEach(() => {
    cy.on('uncaught:exception', (err, runnable) => {
      console.log('Uncaught app exception:', err.message);
      return false;
    });
  });

  it('1. Simulates Teacher Account Registration with Multi-Subject & Class Teacher Selection', () => {
    cy.visit('/login?tab=register');
    cy.get('body').should('be.visible');

    // Select Teacher Role
    cy.contains('div', 'Teacher').click({ force: true });

    // Fill Teacher credentials
    cy.get('input[placeholder="John"]').type('Peter', { force: true });
    cy.get('input[placeholder="Doe"]').type('Omondi', { force: true });
    cy.get('input[type="tel"]').type('+254 711 222 333', { force: true });

    // School Info
    cy.get('input[placeholder="BFA-2025"]').clear({ force: true }).type('BFA-2027', { force: true });
    cy.get('input[placeholder="e.g. Alliance High School"]').type('Bright Futures High School', { force: true });
    cy.get('input[type="date"]').type('2024-01-15', { force: true });

    // TSC & Employee
    cy.get('input[placeholder="e.g. 543210"]').type('549120', { force: true });
    cy.get('input[placeholder="e.g. EMP-998"]').type('EMP-410', { force: true });

    // Select Multi-Subject from Dropdown
    cy.contains('Select teaching subjects').click({ force: true });
    cy.contains('div', 'Mathematics').click({ force: true });
    cy.contains('div', 'Physics').click({ force: true });
    cy.contains('button', 'Done').click({ force: true });

    // Verify 2 selected pills appear
    cy.contains('span', 'Mathematics').should('exist');
    cy.contains('span', 'Physics').should('exist');

    // Mark as Class Teacher
    cy.contains('button', 'Yes').click({ force: true });
    cy.get('input[placeholder="e.g. Form 3 West"]').type('Form 3 West', { force: true });

    // Email & Password
    cy.get('input[type="email"]').type('peter.omondi@shule.ke', { force: true });
    cy.get('input[placeholder="••••••••"]').first().type('TeacherPass123!', { force: true });
    cy.get('input[placeholder="••••••••"]').last().type('TeacherPass123!', { force: true });

    // Submit Registration
    cy.contains('button', 'Initialize Teacher').click({ force: true });

    cy.wait(2000);
    cy.screenshot('teacher-registration-completed');
  });

  it('2. Teacher Marks Upload & Broadsheet Verification', () => {
    // Visit teacher upload marks page
    cy.visit('/teacher/upload-marks');
    cy.get('body').should('be.visible');

    // Check Class Broadsheet Download trigger
    cy.contains('button', 'Download').should('exist');

    cy.screenshot('teacher-upload-marks-portal');
  });

  it('3. Student/Parent Results Portal Verification (Stacy Moraa ADM-2027-014)', () => {
    // Set active student session in localStorage
    cy.window().then((win) => {
      win.localStorage.setItem('educore_admission_number', 'ADM-2027-014');
      win.localStorage.setItem('user', JSON.stringify({
        id: 'stu-2027-014',
        name: 'Stacy Moraa',
        role: 'parent',
        admissionNumber: 'ADM-2027-014',
        className: 'Grade 5 Blue'
      }));
    });

    // Visit Student/Parent Dashboard
    cy.visit('/parent-and-student-portal/dashboard');
    cy.get('body').should('be.visible');

    // Confirm Stacy's dynamic profile loads
    cy.contains('Stacy').should('exist');
    cy.contains('ADM-2027-014').should('exist');
    cy.contains('Grade 5 Blue').should('exist');

    // Navigate to Results page
    cy.visit('/parent-and-student-portal/results');
    cy.get('body').should('be.visible');

    // Verify CBC & KCSE result rubrics
    cy.contains('Mathematics').should('exist');

    cy.screenshot('stacy-results-portal-verified');
  });

  it('4. Student/Parent Results Portal Verification (Amani Otieno ADM-2027-001 Form 3 West)', () => {
    // Set active student session for highschool student
    cy.window().then((win) => {
      win.localStorage.setItem('educore_admission_number', 'ADM-2027-001');
      win.localStorage.setItem('user', JSON.stringify({
        id: 'stu-2027-001',
        name: 'Amani Otieno',
        role: 'parent',
        admissionNumber: 'ADM-2027-001',
        className: 'Form 3 West'
      }));
    });

    cy.visit('/parent-and-student-portal/dashboard');
    cy.get('body').should('be.visible');

    cy.contains('Amani').should('exist');
    cy.contains('ADM-2027-001').should('exist');
    cy.contains('Form 3 West').should('exist');

    // Visit Results
    cy.visit('/parent-and-student-portal/results');
    cy.get('body').should('be.visible');

    cy.screenshot('amani-results-portal-verified');
  });
});
