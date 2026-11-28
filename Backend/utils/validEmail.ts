import Validate from 'validator';

export const validate = (email: string): boolean => {
    return  Validate.isEmail(email)
}