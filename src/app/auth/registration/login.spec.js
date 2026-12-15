import { expect, test, vi, beforeEach} from 'vitest';
import { hLogin } from './login.utili';

// for this test, since we're doing local storage rn 
 // we need to mock local storage and stuff like that for the test since
// we won't actually have access to it frfr

beforeEach(() => {
  // mock localStorage, based off of this
  // https://gist.github.com/mustafadalga/fbb9e1bab21b290131d4f721e291d51a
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

    test ('Test: should log in a previously registered user (not new users)', async () => {
        
        // create a fake json user that the program "pulled"
        const mockUser = {
            Name: 'Ervin Howell',
            username: 'Antonette',
            email: 'Shanna@melissa.tv',
            phone: '010-692-6593',
            zip: '90566',
            address: {street: 'Victor Plains' },
        };


        // mock json pull
        // https://vitest.dev/api/vi.html
        // https://vitest.dev/api/
        globalThis.fetch = vi.fn(() =>
            Promise.resolve({
                json: () => Promise.resolve([mockUser]),
            })
        );

        // call the function
        const result = await hLogin('Antonette', 'Victor Plains');

        // we expect it to work
        expect(result.success).toBe(true);
    
        //const saved = JSON.parse(localStorage.getItem('userInfo'));
        //expect(saved.Email).toBe('Shanna@melissa.tv');
        expect(result.userInfo.newUser).toBe('No');

    });

    test ('Test: should not log in an invalid user', async () => {
        
        // create a fake json user that the program "pulled"
        const mockUser = {
            Name: 'Ervin Howell',
            username: 'Antonette',
            email: 'Shanna@melissa.tv',
            phone: '010-692-6593',
            zip: '90566',
            address: {street: 'Victor Plains' },
        };


        // mock json pull
        // https://vitest.dev/api/vi.html
        // https://vitest.dev/api/
        globalThis.fetch = vi.fn(() =>
            Promise.resolve({
                json: () => Promise.resolve([mockUser]),
            })
        );

        // call the function
        const result = await hLogin('bookie', 'greg');

        // we expect it to not work
        expect(result.success).toBe(false);
        expect(result.message).toBe('No account with that username or wrong password');

    });
