import { defineStore } from "pinia";
import { appointmentService } from "../shared/appointment-service";
import { legacyVoucherService } from "../shared/legacy-voucher-service";
import { userService } from "../shared/user-service";

export const useAppointmentsStore = defineStore("appointments", {
  state: () => ({
    appointments: [],
    appointment: null,
    locale: null,
    groupSlots: [],
  }),

  getters: {
    sortedAppointments: (state) => {
      return [...state.appointments].sort((a, b) => {
        if (a === null) return 1;
        if (b === null) return -1;
        return new Date(a.date) - new Date(b.date);
      });
    },
  },

  actions: {
    async searchSlots(query) {
      const slots = await appointmentService.searchSlots(query);
      return slots;
    },

    async addAppointment(appointment) {
      const result = await appointmentService.saveAppointment(
        appointment,
        this.locale,
      );
      return result;
    },

    async addAdminAppointment(appointment, token) {
      const result = await appointmentService.saveAdminAppointment(
        appointment,
        token,
      );
      return result;
    },

    async verifyAppointment(id, token) {
      const result = await appointmentService.verifyAppointment(
        id,
        token,
        this.locale,
      );
      return result;
    },

    async getAppointments(date, token) {
      const appointments = await appointmentService.getAppointments(
        date,
        token,
      );
      appointments.sort((a, b) => {
        if (a === null) return 1;
        if (b === null) return -1;
        return new Date(a.date) - new Date(b.date);
      });
      this.appointments = appointments;
    },

    async getAppointment(appointmentId, token) {
      const appointment = await appointmentService.getAppointment(
        appointmentId,
        token,
      );
      return appointment;
    },

    // Optimistic: the card shows the new state at once and goes back to the
    // previous one if the API refuses. Returns "" or the error.
    async updateAppointmentState(appointmentId, appointmentState, token) {
      const appointment = this.appointments?.find(
        (a) => a.appointmentId === appointmentId,
      );
      const previous = appointment?.state;
      if (appointment) appointment.state = appointmentState.state;
      const error = await appointmentService.updateAppointmentState(
        appointmentId,
        appointmentState,
        token,
      );
      if (error && appointment) appointment.state = previous;
      return error;
    },

    async updateAppointment(appointment, token) {
      const result = await appointmentService.updateAppointment(
        appointment,
        token,
        this.locale,
      );
      if (result.success) {
        const index = this.appointments.findIndex(
          (a) => a.appointmentId === result.payload.appointmentId,
        );
        if (index !== -1) {
          this.appointments.splice(index, 1, result.payload);
        }
      }
      return result;
    },

    async updateAdminAppointment(appointment, token) {
      const result = await appointmentService.updateAdminAppointment(
        appointment,
        token,
      );
      if (result.success) {
        const index = this.appointments.findIndex(
          (a) => a.appointmentId === result.payload.appointmentId,
        );
        if (index !== -1) {
          this.appointments.splice(index, 1, result.payload);
        }
      }
      return result;
    },

    async deleteAppointment(appointmentId, token) {
      const result = await appointmentService.deleteAppointment(
        appointmentId,
        token,
        this.locale,
      );
      if (result.success) {
        this.appointments = this.appointments.filter(
          (a) => a.appointmentId !== appointmentId,
        );
      }
      return result;
    },

    async getGroupSlots(query, token) {
      const result = await appointmentService.getGroupSlots(query, token);
      this.groupSlots = result.payload;
    },

    setLocale(locale) {
      this.locale = locale;
    },

    async getUsers(page, itemsPerPage, token) {
      return await userService.getUsers(page, itemsPerPage, token);
    },

    async updateUser(user, token) {
      return await userService.updateUser(user, token);
    },

    async getRoles(token) {
      return await userService.getRoles(token);
    },

    async getLegacyVoucher(id, token) {
      return await legacyVoucherService.searchVoucher(id, token);
    },

    async redeemLegacyVoucher(id, token) {
      return await legacyVoucherService.redeemVoucher(id, token);
    },
  },
});
