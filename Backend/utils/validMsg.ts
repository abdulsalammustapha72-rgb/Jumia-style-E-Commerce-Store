export const validateMsg = (message: string): boolean => {
    const trimMsg = message.trim();
    return trimMsg.length >= 10 && trimMsg.length <= 1000;
}