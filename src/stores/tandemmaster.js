import { defineStore } from "pinia";
import { tandemmasterService } from "../shared/tandemmaster-service";

export const useTandemmasterStore = defineStore("tandemmaster", {
  state: () => ({
    tandemmasters: [],
  }),

  getters: {},

  actions: {
    async addTandemmaster(tandemmaster, token) {
      const result = await tandemmasterService.addTandemmaster(
        tandemmaster,
        token,
      );
      this.tandemmasters.unshift(result.payload);
      return result;
    },

    async getTandemmaster(token) {
      const result = await tandemmasterService.getTandemmaster(token);
      this.tandemmasters = result.payload;
      return result;
    },

    async updateTandemmaster(tandemmaster, token) {
      const result = await tandemmasterService.updateTandemmaster(
        tandemmaster,
        token,
      );
      const index = this.tandemmasters.findIndex(
        (t) => t.id === result.payload.id,
      );
      if (index !== -1) {
        this.tandemmasters.splice(index, 1, result.payload);
      }
      return result;
    },

    async deleteTandemmaster(id, token) {
      const result = await tandemmasterService.deleteTandemmaster(id, token);
      this.tandemmasters = this.tandemmasters.filter((t) => t.id !== id);
      return result;
    },

    async getTandemmasterDetails(tandemmasterId, token) {
      return await tandemmasterService.getTandemmasterDetails(
        tandemmasterId,
        token,
      );
    },

    async getMeTandemmaster(token) {
      return await tandemmasterService.getMeTandemmaster(token);
    },

    async updateTandemmasterAssigments(tandemmasterDetails, token) {
      return await tandemmasterService.updateTandemmasterAssigments(
        tandemmasterDetails,
        token,
      );
    },

    async updateMeTandemmasterAssigments(tandemmasterDetails, token) {
      return await tandemmasterService.updateMeTandemmasterAssigments(
        tandemmasterDetails,
        token,
      );
    },
  },
});
