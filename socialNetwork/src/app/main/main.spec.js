import { expect, test, vi, beforeEach} from 'vitest';
import { getPost, filterPosts } from './main.utli';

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

test ('Test: should fetch all articles for current logged in user', async () => {

    const mockUser = {
        Name: 'Ervin Howell',
        username: 'Bret',
        email: 'Shanna@melissa.tv',
        phone: '010-692-6593',
        zip: '90566',
        address: {street: 'Victor Plains' },
        Id: 2,
    };

    const mockUsersResponse = [
        { id: 1, username: 'Bret' },
        { id: 2, username: 'Antonette' },
        { id: 3, username: 'Samantha' },
    ];

    const mockPostsResponse = [
        { userId: 2, id: 1, title: 'Post 1' },
        { userId: 2, id: 2, title: 'Post 2' },
    ];

    const mockFriends = [];

    globalThis.fetch = vi.fn((url) => {
        if (url.includes('users')) {
            return Promise.resolve({
                json: () => Promise.resolve(mockUsersResponse),
            });
        }
        if (url.includes('posts')) {
            return Promise.resolve({
                json: () => Promise.resolve(mockPostsResponse),
            });
        }
        return Promise.reject(new Error('Unexpected fetch URL: ' + url));
    });

    const result = await getPost(mockUser, mockFriends);
    expect(result.success).toBe(true);
    expect(result.userPosts).toBeDefined();

});

test ('Test: should fetch subset of articles for current logged in user given search keyword', async () => {


    const mockPosts = [
        { caption: 'Sunny day at the beach', author: 'Bret', time: '2024-06-01T10:00:00Z' },
        { caption: 'Rainy afternoon', author: 'Antonette', time: '2024-06-02T12:00:00Z' },
        { caption: 'Hiking in the sun', author: 'Samantha', time: '2024-06-03T14:00:00Z' },
    ];

    //let result = await getPost(mockUser);
    let caption = "sun";
    let result = filterPosts(mockPosts, caption);
    expect(result.length).toBe(2);

});

    