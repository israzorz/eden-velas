import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';
import { isStrongPassword } from '../utils/password';

export function IsStrongPassword(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isStrongPassword',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown): boolean {
          return typeof value === 'string' && isStrongPassword(value);
        },
        defaultMessage(_args: ValidationArguments): string {
          return 'La clave debe tener mínimo 8 caracteres, una mayúscula, una minúscula, un número y un símbolo.';
        },
      },
    });
  };
}
