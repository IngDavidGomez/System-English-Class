import { validate } from 'class-validator';
import { RegisterDto } from './auth.dto';

describe('RegisterDto', () => {
  it('rejects weak passwords and accepts a valid registration', async () => {
    const dto = Object.assign(new RegisterDto(), { firstName: 'Ana', lastName: 'Solano', email: 'ana@example.com', password: 'short' });
    expect((await validate(dto)).some((error) => error.property === 'password')).toBe(true);
    dto.password = 'StrongPass123';
    expect(await validate(dto)).toHaveLength(0);
  });
});
