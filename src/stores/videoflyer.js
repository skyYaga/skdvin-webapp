import { defineStore } from "pinia";
import { videoflyerService } from "../shared/videoflyer-service";

export const useVideoflyerStore = defineStore("videoflyer", {
  state: () => ({
    videoflyers: [],
  }),

  getters: {},

  actions: {
    async addVideoflyer(videoflyer, token) {
      const result = await videoflyerService.addVideoflyer(videoflyer, token);
      this.videoflyers.unshift(result.payload);
      return result;
    },

    async getVideoflyer(token) {
      const result = await videoflyerService.getVideoflyer(token);
      this.videoflyers = result.payload;
      return result;
    },

    async updateVideoflyer(videoflyer, token) {
      const result = await videoflyerService.updateVideoflyer(
        videoflyer,
        token,
      );
      const index = this.videoflyers.findIndex(
        (t) => t.id === result.payload.id,
      );
      if (index !== -1) {
        this.videoflyers.splice(index, 1, result.payload);
      }
      return result;
    },

    async deleteVideoflyer(id, token) {
      const result = await videoflyerService.deleteVideoflyer(id, token);
      this.videoflyers = this.videoflyers.filter((t) => t.id !== id);
      return result;
    },

    async getVideoflyerDetails(videoflyerId, token) {
      return await videoflyerService.getVideoflyerDetails(videoflyerId, token);
    },

    async getMeVideoflyer(token) {
      return await videoflyerService.getMeVideoflyer(token);
    },

    async updateVideoflyerAssigments(videoflyerDetails, token) {
      return await videoflyerService.updateVideoflyerAssigments(
        videoflyerDetails,
        token,
      );
    },

    async updateMeVideoflyerAssigments(videoflyerDetails, token) {
      return await videoflyerService.updateMeVideoflyerAssigments(
        videoflyerDetails,
        token,
      );
    },
  },
});
