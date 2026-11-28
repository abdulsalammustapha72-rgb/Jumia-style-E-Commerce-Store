export const validatePhone = (phone: string): boolean => {
    const phoneRegex: RegExp = /^\+?[1-9]\d{1,14}$/
    return phoneRegex.test(phone.trim())
}