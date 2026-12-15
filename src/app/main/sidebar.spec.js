import { expect, test, vi, beforeEach} from 'vitest';
import { addFriendUtility, Clear } from './sidebar.utli';
import { getPost } from './main.utli';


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


test ('should log out a user',async () => {
    const result =  await Clear();
    expect(localStorage.getItem('userInfo')).toBe(null);
    expect(result.success).toBe(true);
 });

// mock imported date function
vi.mock("./main.utli", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    RanDateToNow: () => new Date("2024-01-01T00:00:00Z"),
  };
});

 test ('Test: should add articles when adding a follower (posts state is larger)', async () => {
  
  const userInfo = { Id: 1, Username: "Bret" };
  const friendsBefore = ["Antonette"];

  // Mock users returned from JSONPlaceholder
  const mockUsers = [
    { id: 1, username: "Bret" },
    { id: 2, username: "Antonette" },
    { id: 3, username: "Elwyn.Skiles" },
  ];

  // Posts for user
  const mockUserPosts = [
    { userId: 1, id: 1, title: "Bret post" },
    { userId: 1, id: 2, title: "Another Bret post" },
  ];

  // Posts for existing friend
  const mockAntonettePosts = [{ userId: 2, id: 3, title: "Antonette post" }];

  // Posts for new friend
  const mockElwynPosts = [
    { userId: 3, id: 4, title: "Elwyn post" },
    { userId: 3, id: 5, title: "More from Elwyn" },
  ];

  // https://vitest.dev/api/mock
  // have to do it in the order that each fetch is called so it works correctly
  globalThis.fetch = vi
    .fn()
    // all users
    .mockResolvedValueOnce({ json: () => Promise.resolve(mockUsers) })

    // then before all users
    .mockResolvedValueOnce({ json: () => Promise.resolve(mockUsers) })

    // then before users posts
    .mockResolvedValueOnce({ json: () => Promise.resolve(mockUserPosts) })

    // then before friends posts
    .mockResolvedValueOnce({ json: () => Promise.resolve(mockAntonettePosts) })

    // now after all users
    .mockResolvedValueOnce({ json: () => Promise.resolve(mockUsers) })

    // now after users’s posts
    .mockResolvedValueOnce({ json: () => Promise.resolve(mockUserPosts) })

    // now after friends’s posts
    .mockResolvedValueOnce({ json: () => Promise.resolve(mockAntonettePosts) })

    // now after new friends’s posts
    .mockResolvedValueOnce({ json: () => Promise.resolve(mockElwynPosts) });

  // current friend and add a new friend
  const allFriends = [{ username: "Antonette" }];
  const result = await addFriendUtility(allFriends, "Elwyn.Skiles");

  expect(result.success).toBe(true);

  // we need to get the posts from before and after
  // adding the new friend so we can check if its larger
  const before = await getPost(userInfo, friendsBefore);
  const after = await getPost(userInfo, result.updatedFriends.map(f => f.username));

  // the test
  expect(after.userPosts.length).toBeGreaterThan(before.userPosts.length);

});

test("should remove articles when removing a follower (posts state is smaller)", async () => {

  // literally the same as above but with very tiny differences
  const userInfo = { Id: 1, Username: "Bret" };

  // Mock all users
  const mockUsers = [
    { id: 1, username: "Bret" },
    { id: 2, username: "Antonette" },
    { id: 3, username: "Elwyn.Skiles" },
  ];

  // users posts
  const mockUserPosts = [
    { userId: 1, id: 1, title: "Bret post" },
    { userId: 1, id: 2, title: "Another Bret post" },
  ];

  // Friends’ posts
  const mockAntonettePosts = [{ userId: 2, id: 3, title: "Antonette post" }];

  // new friends posts
  const mockElwynPosts = [
    { userId: 3, id: 4, title: "Elwyn post" },
    { userId: 3, id: 5, title: "More from Elwyn" },
  ];

  const currFriends = [
    { username: "Antonette" },
    { username: "Elwyn.Skiles" },
  ];

  globalThis.fetch = vi
    .fn()
    
    .mockResolvedValueOnce({ json: () => Promise.resolve(mockUsers) })
    
    .mockResolvedValueOnce({ json: () => Promise.resolve(mockUserPosts) })
    
    .mockResolvedValueOnce({ json: () => Promise.resolve(mockAntonettePosts) })
    
    .mockResolvedValueOnce({ json: () => Promise.resolve(mockElwynPosts) })
    
    .mockResolvedValueOnce({ json: () => Promise.resolve(mockUsers) })
    
    .mockResolvedValueOnce({ json: () => Promise.resolve(mockUserPosts) })
   
    .mockResolvedValueOnce({ json: () => Promise.resolve(mockAntonettePosts) });

  // before removing
  const before = await getPost(userInfo, currFriends.map(f => f.username));

  // pretend removing friend
  const updatedFriends = currFriends.filter(f => f.username !== "Elwyn.Skiles");

  // after removing
  const after = await getPost(userInfo, updatedFriends.map(f => f.username));

  // posts should shrink
  expect(after.userPosts.length).toBeLessThan(before.userPosts.length);
  expect(globalThis.fetch).toHaveBeenCalled();
});