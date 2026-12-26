const VIT_STUDENT_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@vitstudent\.ac\.in$/i;
const VIT_STAFF_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@vit\.ac\.in$/i;

function validateRegistrationInput(data) {
  const errors = [];
  const { full_name, email, password, confirm_password, role, vit_id, department } = data;

  // Name
  if (!full_name || full_name.trim().length < 2) {
    errors.push('Full name must be at least 2 characters.');
  }

  // VIT Email Domain Check
  if (!email) {
    errors.push('VIT institutional email address is required.');
  } else {
    const isStudentEmail = VIT_STUDENT_EMAIL_REGEX.test(email.trim());
    const isStaffEmail = VIT_STAFF_EMAIL_REGEX.test(email.trim());

    if (!isStudentEmail && !isStaffEmail) {
      errors.push('Only official VIT email addresses are accepted (@vitstudent.ac.in or @vit.ac.in).');
    }

    // Role-domain coherence
    if (role === 'STUDENT' && !isStudentEmail) {
      errors.push('Student registrations must use an @vitstudent.ac.in email address.');
    }
    if (['FACULTY', 'SECURITY_STAFF', 'ADMIN'].includes(role) && !isStaffEmail) {
      errors.push(`${role} registrations must use an official @vit.ac.in institutional email address.`);
    }
  }

  // Password Complexity
  if (!password) {
    errors.push('Password is required.');
  } else {
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long.');
    }
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter.');
    }
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter.');
    }
    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one digit.');
    }
  }

  if (password && confirm_password && password !== confirm_password) {
    errors.push('Passwords do not match.');
  }

  // Role validation
  const validRoles = ['STUDENT', 'FACULTY', 'SECURITY_STAFF'];
  if (!role || !validRoles.includes(role)) {
    errors.push(`Please select a valid campus role (${validRoles.join(', ')}).`);
  }

  // VIT Registration / Employee ID
  if (!vit_id || vit_id.trim().length < 4) {
    errors.push('A valid VIT Registration Number or Employee ID is required.');
  }

  // Department
  if (!department || department.trim().length < 2) {
    errors.push('Department/School is required (e.g. SCOPE, SENSE, SITE, Security).');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

function validateLoginInput(data) {
  const errors = [];
  const { email, password } = data;

  if (!email || !email.trim()) {
    errors.push('Institutional email is required.');
  } else if (!VIT_STUDENT_EMAIL_REGEX.test(email.trim()) && !VIT_STAFF_EMAIL_REGEX.test(email.trim())) {
    errors.push('Must be a valid VIT institutional email address.');
  }

  if (!password) {
    errors.push('Password is required.');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

module.exports = {
  validateRegistrationInput,
  validateLoginInput,
  VIT_STUDENT_EMAIL_REGEX,
  VIT_STAFF_EMAIL_REGEX
};
