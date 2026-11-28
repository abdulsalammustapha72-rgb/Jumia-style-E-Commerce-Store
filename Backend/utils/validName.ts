export const validateName = (name: string): boolean => {
    const nameRegex = /^\p{L}+(?:[ ''-]\p{L}+)*$/u;
    return nameRegex.test(name.trim());
}