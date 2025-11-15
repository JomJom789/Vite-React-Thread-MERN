function md5(input: string): string {
  const str = input.toLowerCase().trim();
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16);
}

export const getGravatarUrl = (email: string): string => {
  const hash = md5(email);
  return `https://www.gravatar.com/avatar/${hash}?d=identicon`;
};