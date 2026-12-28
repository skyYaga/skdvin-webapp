import { defineStore } from "pinia";
import { jumpdayService } from "../shared/jumpday-service";

export const useJumpdayStore = defineStore("jumpday", {
  state: () => ({
    jumpdays: [],
  }),

  getters: {
    getJumpdayByDate: (state) => (date) =>
      state.jumpdays.find((j) => j.date === date),
  },

  actions: {
    async getJumpdays(yearMonth, token) {
      const jumpdays = await jumpdayService.getJumpdays(yearMonth, token);
      if (typeof jumpdays === "number") {
        return jumpdays;
      }
      this.jumpdays = jumpdays;
      return "";
    },

    async addJumpday(jumpday, token) {
      const result = await jumpdayService.addJumpday(jumpday, token);
      if (result.success) {
        this.jumpdays.unshift(result.payload);
      }
      return result;
    },

    async updateJumpday(jumpday, token) {
      const result = await jumpdayService.updateJumpday(jumpday, token);
      if (result.success) {
        const index = this.jumpdays.findIndex(
          (j) => j.date === result.payload.date,
        );
        if (index !== -1) {
          this.jumpdays.splice(index, 1, result.payload);
        }
      }
      return result;
    },

    async deleteJumpday(date, token) {
      const result = await jumpdayService.deleteJumpday(date, token);
      if (result.success) {
        this.jumpdays = this.jumpdays.filter((j) => j.date !== date);
      }
      return result;
    },
  },
});
