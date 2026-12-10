"use client";

import React, { useState } from "react";
import { FaCog, FaPercentage, FaTruck, FaSave, FaSpinner, FaPlus, FaTrash } from "react-icons/fa";
import { motion } from "framer-motion";
import { useGetSettingsQuery, useUpdateSettingsMutation } from "@/redux/api/Settings";
import Swal from "sweetalert2";
import { SORTED_CITIES } from "@/utils/pakistaniCities";
import { AdminCardListSkeleton } from "@/components/ui/Skeletons";
import { AdminPageHeader, AdminButton, AdminInput, AdminSelect } from "@/components/admin/AdminUi";

const Input = AdminInput;

const Button = ({ className, children, ...props }) => {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ringColor focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-buttonForeground ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

const DEFAULT_TAX_SETTINGS = {
  enabled: true,
  type: 'percentage',
  value: 8,
  description: 'Sales Tax',
};

const DEFAULT_SHIPPING_SETTINGS = {
  enabled: true,
  type: 'fixed',
  value: 500,
  freeShippingAbove: 5000,
  description: 'Standard Shipping',
  cityCharges: {},
};

export default function SettingsPage() {
  const {
    data: settingsData,
    isLoading,
    error,
    refetch,
  } = useGetSettingsQuery();

  const [updateSettings, { isLoading: isUpdating }] = useUpdateSettingsMutation();

  const serverSettings = settingsData?.data?.settings;
  const [draftTax, setDraftTax] = useState(null);
  const [draftShipping, setDraftShipping] = useState(null);

  const taxSettings = draftTax ?? serverSettings?.tax ?? DEFAULT_TAX_SETTINGS;
  const serverShippingBase = serverSettings?.shipping
    ? {
        ...serverSettings.shipping,
        cityCharges: serverSettings.shipping.cityCharges || {},
      }
    : DEFAULT_SHIPPING_SETTINGS;
  const shippingSettings = draftShipping ?? serverShippingBase;

  const setTaxSettings = (updater) => {
    setDraftTax((prev) => {
      const base = prev ?? serverSettings?.tax ?? DEFAULT_TAX_SETTINGS;
      return typeof updater === 'function' ? updater(base) : updater;
    });
  };

  const setShippingSettings = (updater) => {
    setDraftShipping((prev) => {
      const base = prev ?? serverShippingBase;
      return typeof updater === 'function' ? updater(base) : updater;
    });
  };

  const handleSave = async () => {
    try {
      Swal.fire({
        title: 'Saving...',
        text: 'Please wait',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      await updateSettings({
        tax: taxSettings,
        shipping: shippingSettings,
      }).unwrap();

      Swal.fire({
        title: 'Saved!',
        text: 'Settings have been updated successfully',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false,
      });

      refetch();
    } catch (error) {
      Swal.fire({
        title: 'Error!',
        text: error?.data?.message || 'Failed to update settings',
        icon: 'error',
      });
    }
  };

  if (isLoading) {
    return <AdminCardListSkeleton rows={5} />;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-red-500">Failed to load settings</p>
          <p className="text-sm text-mutedForeground mt-2">
            {error?.data?.message || "Please try again later"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      <AdminPageHeader
        kicker="Configuration"
        title="Tax & Shipping Rules"
        description="Configure sales tax rates, standard shipping charges, and city-wise rates"
        actions={
          <AdminButton
            type="button"
            variant="primary"
            onClick={handleSave}
            disabled={isUpdating}
          >
            {isUpdating ? (
              <>
                <FaSpinner className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <FaSave />
                Save Settings
              </>
            )}
          </AdminButton>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tax Settings */}
        <div className="bg-cardBackground border border-hairline p-6 rounded-xl">
          <div className="flex items-center gap-3 mb-5 pb-4 border-b border-hairline">
            <div className="w-8 h-8 rounded-lg bg-cream/65 text-burgundy flex items-center justify-center">
              <FaPercentage className="w-3.5 h-3.5" />
            </div>
            <h2 className="text-base font-medium text-ink">Tax Settings</h2>
          </div>

          <div className="space-y-4">
            {/* Enable/Disable Tax */}
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Enable Tax</label>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={taxSettings.enabled}
                  onChange={(e) =>
                    setTaxSettings({ ...taxSettings, enabled: e.target.checked })
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-mutedBackground/50 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-ringColor rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-hairline after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>

            {taxSettings.enabled && (
              <>
                {/* Tax Type */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Tax Type
                  </label>
                  <AdminSelect
                    value={taxSettings.type}
                    onChange={(e) =>
                      setTaxSettings({ ...taxSettings, type: e.target.value })
                    }
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (PKR)</option>
                  </AdminSelect>
                </div>

                {/* Tax Value */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Tax Value
                    {taxSettings.type === 'percentage' ? ' (%)' : ' (PKR)'}
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step={taxSettings.type === 'percentage' ? '0.1' : '1'}
                    value={taxSettings.value}
                    onChange={(e) =>
                      setTaxSettings({
                        ...taxSettings,
                        value: parseFloat(e.target.value) || 0,
                      })
                    }
                    placeholder={
                      taxSettings.type === 'percentage'
                        ? 'Enter percentage (e.g., 8)'
                        : 'Enter amount (e.g., 100)'
                    }
                  />
                </div>

                {/* Tax Description */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Description
                  </label>
                  <Input
                    type="text"
                    value={taxSettings.description}
                    onChange={(e) =>
                      setTaxSettings({
                        ...taxSettings,
                        description: e.target.value,
                      })
                    }
                    placeholder="Sales Tax"
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Shipping Settings */}
        <div className="bg-cardBackground border border-hairline p-6 rounded-xl">
          <div className="flex items-center gap-3 mb-5 pb-4 border-b border-hairline">
            <div className="w-8 h-8 rounded-lg bg-cream/65 text-burgundy flex items-center justify-center">
              <FaTruck className="w-3.5 h-3.5" />
            </div>
            <h2 className="text-base font-medium text-ink">Shipping Settings</h2>
          </div>

          <div className="space-y-4">
            {/* Enable/Disable Shipping */}
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Enable Shipping</label>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={shippingSettings.enabled}
                  onChange={(e) =>
                    setShippingSettings({
                      ...shippingSettings,
                      enabled: e.target.checked,
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-mutedBackground/50 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-ringColor rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-hairline after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>

            {shippingSettings.enabled && (
              <>
                {/* Shipping Type */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Shipping Type
                  </label>
                  <AdminSelect
                    value={shippingSettings.type}
                    onChange={(e) =>
                      setShippingSettings({
                        ...shippingSettings,
                        type: e.target.value,
                      })
                    }
                  >
                    <option value="fixed">Fixed Amount</option>
                    <option value="percentage">Percentage of Order</option>
                    <option value="free_above">Free Above Threshold</option>
                    <option value="city_wise">City-wise Delivery Charges</option>
                  </AdminSelect>
                </div>

                {/* Shipping Value - Only show if not city_wise */}
                {shippingSettings.type !== 'city_wise' && (
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Shipping Cost
                      {shippingSettings.type === 'percentage' ? ' (%)' : ' (PKR)'}
                    </label>
                    <Input
                      type="number"
                      min="0"
                      step={shippingSettings.type === 'percentage' ? '0.1' : '1'}
                      value={shippingSettings.value}
                      onChange={(e) =>
                        setShippingSettings({
                          ...shippingSettings,
                          value: parseFloat(e.target.value) || 0,
                        })
                      }
                      placeholder={
                        shippingSettings.type === 'percentage'
                          ? 'Enter percentage'
                          : 'Enter amount'
                      }
                    />
                  </div>
                )}

                {/* City-wise Delivery Charges */}
                {shippingSettings.type === 'city_wise' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="block text-sm font-medium">
                        City-wise Delivery Charges (PKR)
                      </label>
                      <p className="text-xs text-mutedForeground">
                        Set different delivery charges for each city
                      </p>
                    </div>

                    {/* Default/Other City Charge */}
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Default Charge (for cities not listed) (PKR)
                      </label>
                      <Input
                        type="number"
                        min="0"
                        step="1"
                        value={shippingSettings.value || 500}
                        onChange={(e) =>
                          setShippingSettings({
                            ...shippingSettings,
                            value: parseFloat(e.target.value) || 0,
                          })
                        }
                        placeholder="Enter default delivery charge"
                        onFocus={(e) => e.target.select()}
                      />
                    </div>

                    {/* City Charges List */}
                    <div className="space-y-2 max-h-96 overflow-y-auto border border-borderColor rounded-md p-3">
                      {SORTED_CITIES.map((city) => {
                        const currentCharge = shippingSettings.cityCharges?.[city] || '';
                        return (
                          <div key={city} className="flex items-center gap-2">
                            <label className="flex-1 text-sm font-medium min-w-[150px]">
                              {city}:
                            </label>
                            <Input
                              type="number"
                              min="0"
                              step="1"
                              value={currentCharge}
                              onChange={(e) => {
                                const newCityCharges = {
                                  ...shippingSettings.cityCharges,
                                };
                                const value = parseFloat(e.target.value);
                                if (value && value > 0) {
                                  newCityCharges[city] = value;
                                } else {
                                  delete newCityCharges[city];
                                }
                                setShippingSettings({
                                  ...shippingSettings,
                                  cityCharges: newCityCharges,
                                });
                              }}
                              placeholder="Enter charge (PKR)"
                              className="flex-1"
                            />
                            {currentCharge && (
                              <button
                                type="button"
                                onClick={() => {
                                  const newCityCharges = {
                                    ...shippingSettings.cityCharges,
                                  };
                                  delete newCityCharges[city];
                                  setShippingSettings({
                                    ...shippingSettings,
                                    cityCharges: newCityCharges,
                                  });
                                }}
                                className="text-red-500 hover:text-red-700 p-1"
                                title="Remove charge"
                              >
                                <FaTrash className="text-sm" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Free Shipping Above */}
                {shippingSettings.type === 'free_above' && (
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Free Shipping Above (PKR)
                    </label>
                    <Input
                      type="number"
                      min="0"
                      step="1"
                      value={shippingSettings.freeShippingAbove}
                      onChange={(e) =>
                        setShippingSettings({
                          ...shippingSettings,
                          freeShippingAbove: parseFloat(e.target.value) || 0,
                        })
                      }
                      placeholder="Enter minimum order amount"
                    />
                    <p className="text-xs text-mutedForeground mt-1">
                      Orders above this amount will have free shipping
                    </p>
                  </div>
                )}

                {/* Shipping Description */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Description
                  </label>
                  <Input
                    type="text"
                    value={shippingSettings.description}
                    onChange={(e) =>
                      setShippingSettings({
                        ...shippingSettings,
                        description: e.target.value,
                      })
                    }
                    placeholder="Standard Shipping"
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Info Box */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-cream/45 border border-hairline rounded-xl p-5"
      >
        <h3 className="font-medium text-burgundy mb-2 text-sm">How tax and shipping rules apply</h3>
        <ul className="text-sm text-ink-secondary space-y-1 list-disc list-inside">
          <li>
            <strong>Tax:</strong> Applied to order subtotal. Can be percentage or
            fixed amount.
          </li>
          <li>
            <strong>Shipping:</strong> Fixed amount, percentage of order, free
            shipping above a threshold, or city-wise delivery charges.
          </li>
          <li>
            Changes will apply to all new orders. Existing orders will not be
            affected.
          </li>
        </ul>
      </motion.div>
    </motion.div>
  );
}

