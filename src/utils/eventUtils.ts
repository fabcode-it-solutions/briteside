export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const parseCsvEmails = (csvText: string): string[] => {
  const lines = csvText.split('\n');
  const emails: string[] = [];

  lines.forEach(line => {
    const trimmedLine = line.trim();
    if (trimmedLine && isValidEmail(trimmedLine)) {
      emails.push(trimmedLine);
    }
  });

  return emails;
};

export const formatEventDateTime = (date: string, time: string): string => {
  return new Date(`${date}T${time}`).toISOString();
};
