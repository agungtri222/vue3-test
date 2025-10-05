// stores/addons.js
import { defineStore } from 'pinia'
import { client } from '@/services/api'

export const useAddonsStore = defineStore('addons', {
  state: () => ({
    addons: [],
    loading: false,
    error: null,
  }),

  actions: {
    async fetchAddons() {
      this.loading = true
      this.error = null
      try {
        const response = await client.post('v2/management/product/item/addonlist')
        this.addons = response.data.data.map((addon) => ({
          label: addon.name,
          value: addon.id,
        }))
      } catch (err) {
        this.error = err.message || 'Failed to fetch addons'
      } finally {
        this.loading = false
      }
    },
  },
})
