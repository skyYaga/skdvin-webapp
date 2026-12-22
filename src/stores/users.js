import { defineStore } from 'pinia';
import { userService } from '../shared/user-service';

export const useUsersStore = defineStore('users', {
  state: () => ({
    users: [],
    roles: [],
  }),

  actions: {
    async getUsers(page, itemsPerPage, token) {
      const result = await userService.getUsers(page, itemsPerPage, token);
      return result;
    },

    async getRoles(token) {
      const result = await userService.getRoles(token);
      return result;
    },

    async updateUser(user, token) {
      const result = await userService.updateUser(user, token);
      return result;
    },
  },
});
