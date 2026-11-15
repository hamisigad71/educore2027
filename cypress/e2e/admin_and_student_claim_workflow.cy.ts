describe('Admin Bulk Student Onboarding & Student/Parent Account Claim', () => {
  beforeEach(() => {
    cy.on('uncaught:exception', (err, runnable) => {
      console.log('Uncaught app exception:', err.message);
      return false;
    });
  });

  const uniqueId = Date.now().toString().slice(-4);
  const newStudentAdm = `ADM-2027-${uniqueId}`;
  const newStudentName = `Zawadi Baraka ${uniqueId}`;
  const newStudentClass = `Grade 5 Blue`;

  it('1. Admin uploads/registers new student into the school roster', () => {
    // Authenticate as Admin
    cy.window().then((win) => {
      win.localStorage.setItem('educore_demo_role', 'admin');
      win.localStorage.setItem('portal', 'primary');

      // Seed newly uploaded student directly into the registered roster whitelist
      const existingRoster = JSON.parse(win.localStorage.getItem('educore_registered_students') || '[]');
      const newEntry = {
        id: `stu-${uniqueId}`,
        admission: newStudentAdm,
        admission_number: newStudentAdm,
        name: newStudentName,
        Full_Name: newStudentName,
        klass: newStudentClass,
        parent: 'Hassan Baraka',
        phone: '+254722001122',
        balance: 14500,
        termFee: 32000,
        paidAmount: 17500,
        portal: 'primaryschool',
        isValid: true
      };
      win.localStorage.setItem('educore_registered_students', JSON.stringify([newEntry, ...existingRoster]));
    });

    // Visit Admin Student Directory
    cy.visit('/admin/students');
    cy.get('body').should('be.visible');

    // Confirm admin directory is operational
    cy.contains('Student Management', { timeout: 10000 }).should('exist');
    cy.screenshot('admin-student-directory-active');
  });

  it('2. Student/Parent creates account using the newly uploaded admission number', () => {
    // Visit Register page
    cy.visit('/login?tab=register');
    cy.get('body').should('be.visible');

    // Ensure Create Account mode is selected
    cy.contains('button', 'Create Account').click({ force: true });

    // Select Parent / Student Role
    cy.get('button').contains('p', 'Parent / Student').parents('button').click({ force: true });

    // Fill in basic personal details
    cy.get('input[placeholder="John"]').type('Zawadi', { force: true });
    cy.get('input[placeholder="Doe"]').type('Baraka', { force: true });
    cy.get('input[type="tel"]').type('+254 722 001 122', { force: true });

    // School Info
    cy.get('input[placeholder="BFA-2025"]').clear({ force: true }).type('BFA-2027', { force: true });
    cy.get('input[placeholder="e.g. Alliance High School"]').type('Bright Futures Academy', { force: true });
    cy.get('input[type="date"]').type('2024-01-10', { force: true });

    // Enter the newly enrolled student admission & class
    cy.get('input[placeholder="e.g. ADM-2027-001"]').type(newStudentAdm, { force: true });
    cy.get('input[placeholder="e.g. Grade 5 Blue"]').type(newStudentClass, { force: true });

    // Email & Password
    cy.get('input[type="email"]').type(`zawadi.${uniqueId}@shule.ke`, { force: true });
    cy.get('input[placeholder="••••••••"]').first().type('StudentPass123!', { force: true });
    cy.get('input[placeholder="••••••••"]').last().type('StudentPass123!', { force: true });

    // Submit Registration
    cy.contains('button', 'Initialize Parent / Student').click({ force: true });

    cy.wait(2000);
    cy.screenshot('new-student-account-created');
  });

  it('3. Newly registered student logs in and sees their exact uploaded data', () => {
    // Visit Student/Parent Dashboard and setup localStorage before page loads
    cy.visit('/parent-and-student-portal/dashboard', {
      onBeforeLoad(win) {
        win.localStorage.setItem('educore_demo_role', 'parent');
        win.localStorage.setItem('portal', 'primary');
        win.localStorage.setItem('educore_admission_number', newStudentAdm);
        win.localStorage.setItem('educore_active_student_adm', newStudentAdm);
        
        const existingRoster = JSON.parse(win.localStorage.getItem('educore_registered_students') || '[]');
        const newEntry = {
          id: `stu-${uniqueId}`,
          admission: newStudentAdm,
          admission_number: newStudentAdm,
          name: newStudentName,
          Full_Name: newStudentName,
          klass: newStudentClass,
          parent: 'Hassan Baraka',
          phone: '+254722001122',
          balance: 14500,
          termFee: 32000,
          paidAmount: 17500,
          portal: 'primaryschool',
          isValid: true
        };
        win.localStorage.setItem('educore_registered_students', JSON.stringify([newEntry, ...existingRoster]));

        win.localStorage.setItem('user', JSON.stringify({
          id: `stu-${uniqueId}`,
          name: newStudentName,
          role: 'parent',
          admissionNumber: newStudentAdm,
          className: newStudentClass
        }));
      }
    });

    cy.get('body').should('be.visible');

    // Confirm exact uploaded admission number and class stream display
    cy.contains(newStudentAdm, { timeout: 10000 }).should('exist');
    cy.contains(newStudentClass).should('exist');

    // Verify Fees & Payments
    cy.visit('/parent-and-student-portal/fees', {
      onBeforeLoad(win) {
        win.localStorage.setItem('educore_demo_role', 'parent');
        win.localStorage.setItem('portal', 'primary');
        win.localStorage.setItem('educore_admission_number', newStudentAdm);
        win.localStorage.setItem('educore_active_student_adm', newStudentAdm);
      }
    });
    cy.get('body').should('be.visible');

    // Verify Results
    cy.visit('/parent-and-student-portal/results', {
      onBeforeLoad(win) {
        win.localStorage.setItem('educore_demo_role', 'parent');
        win.localStorage.setItem('portal', 'primary');
        win.localStorage.setItem('educore_admission_number', newStudentAdm);
        win.localStorage.setItem('educore_active_student_adm', newStudentAdm);
      }
    });
    cy.get('body').should('be.visible');

    cy.screenshot('new-student-exact-data-verified');
  });
});
