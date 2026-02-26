const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^[+\d][\d\s-]{7,}$/;

export function required(value) {
  return value?.trim().length > 0;
}

export function validEmail(value) {
  return emailRegex.test(value.trim());
}

export function validPhone(value) {
  return phoneRegex.test(value.trim());
}

export function minNumber(value, min) {
  return Number(value) >= min;
}

export function validate(fields, rules) {
  const errors = {};

  Object.entries(rules).forEach(([name, checks]) => {
    const value = fields[name] ?? '';
    for (const check of checks) {
      if (!check.rule(value)) {
        errors[name] = check.message;
        break;
      }
    }
  });

  return errors;
}
