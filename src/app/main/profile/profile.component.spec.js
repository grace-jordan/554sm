import { expect, test, vi, beforeEach} from 'vitest';
import pullInfo from './profile.ulti';

beforeEach(() => {
  // mock localStorage
    globalThis.localStorage = {
        store: {},
        setItem(key, value) {
        this.store[key] = value;
        },
        getItem(key) {
        return this.store[key] || null;
        },
        clear() {
        this.store = {};
        },
    };

    // mock fetch
    globalThis.fetch = vi.fn();
});


test ("Test: should fetch the user's profile username", async () => {
    const mockUser = {
        //Name: 'Ervin Howell',
        username: 'Bret',
        email: 'Shanna@melissa.tv',
        phone: '010-692-6593',
        zip: '90566',
        address: {street: 'Victor Plains' },
        Id: 2,
    };

    localStorage.setItem('userInfo', JSON.stringify(mockUser));
    let result = pullInfo();
    result = JSON.parse(result);

    expect(result.username).toBe('Bret');


});