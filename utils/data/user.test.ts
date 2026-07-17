// @jest-environment node
import db from '@/drizzle/db';
import { deleteUser, restoreUser } from './user';

describe('user data-layer', () => {
  const mockUser = { id: 1, name: 'Test User', email: 'test@example.com' };

  beforeEach(() => {
    jest.restoreAllMocks();
  });

  it('should delete a user and return the deleted user', async () => {
    // deleteUser is a soft delete: db.update(...).set({isDeleted:1}).where().returning()
    const returning = jest.fn().mockResolvedValue([mockUser]);
    const where = jest.fn().mockReturnValue({ returning });
    const updateSpy = jest.spyOn(db, 'update').mockReturnValue({
      set: () => ({ where, returning }),
    } as unknown as ReturnType<typeof db.update>);

    const result = await deleteUser(mockUser.id);
    expect(result).toEqual(mockUser);
    expect(updateSpy).toHaveBeenCalled();
    expect(where).toHaveBeenCalled();
    expect(returning).toHaveBeenCalled();
  });

  it('should return null if user not found during deletion', async () => {
    const returning = jest.fn().mockResolvedValue([]);
    const where = jest.fn().mockReturnValue({ returning });
    jest.spyOn(db, 'update').mockReturnValue({
      set: () => ({ where, returning }),
    } as unknown as ReturnType<typeof db.update>);

    const result = await deleteUser(999);
    expect(result).toBeNull();
    expect(where).toHaveBeenCalled();
    expect(returning).toHaveBeenCalled();
  });

  it('should handle errors during deletion gracefully', async () => {
    const returning = jest.fn().mockRejectedValue(new Error('DB error'));
    const where = jest.fn().mockReturnValue({ returning });
    jest.spyOn(db, 'update').mockReturnValue({
      set: () => ({ where, returning }),
    } as unknown as ReturnType<typeof db.update>);

    const result = await deleteUser(mockUser.id);
    expect(result).toBeNull();
    expect(where).toHaveBeenCalled();
    expect(returning).toHaveBeenCalled();
  });
  it('should restore a user and return the restored user', async () => {
    const mockUser = {
      id: 1,
      name: 'Test User',
      email: 'test@example.com',
      isDeleted: 0,
    };
    const returning = jest.fn().mockResolvedValue([mockUser]);
    const where = jest.fn().mockReturnValue({ returning });
    const updateSpy = jest.spyOn(db, 'update').mockReturnValue({
      set: () => ({
        where,
        returning,
      }),
    } as unknown as ReturnType<typeof db.update>);

    const result = await restoreUser(mockUser.id);
    expect(result).toEqual(mockUser);
    expect(updateSpy).toHaveBeenCalled();
    expect(where).toHaveBeenCalled();
    expect(returning).toHaveBeenCalled();
  });

  it('should return null if user not found during restore', async () => {
    const returning = jest.fn().mockResolvedValue([]);
    const where = jest.fn().mockReturnValue({ returning });
    jest.spyOn(db, 'update').mockReturnValue({
      set: () => ({
        where,
        returning,
      }),
    } as unknown as ReturnType<typeof db.update>);

    const result = await restoreUser(999);
    expect(result).toBeNull();
    expect(where).toHaveBeenCalled();
    expect(returning).toHaveBeenCalled();
  });

  it('should handle errors during restore gracefully', async () => {
    const returning = jest.fn().mockRejectedValue(new Error('DB error'));
    const where = jest.fn().mockReturnValue({ returning });
    jest.spyOn(db, 'update').mockReturnValue({
      set: () => ({
        where,
        returning,
      }),
    } as unknown as ReturnType<typeof db.update>);

    const result = await restoreUser(1);
    expect(result).toBeNull();
    expect(where).toHaveBeenCalled();
    expect(returning).toHaveBeenCalled();
  });
});
