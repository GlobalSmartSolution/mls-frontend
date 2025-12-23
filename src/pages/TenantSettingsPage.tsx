// src/pages/TenantSettingsPage.tsx

import React, { useEffect, useState } from "react";
import { useTenant } from "../tenant/useTenant";
import { useAuth } from "../auth/AuthContext";
import {
  getTenantById,
  upsertTenant,
  Tenant,
} from "../services/tenantService";

const DEFAULT_PRIMARY = "#111827"; // gray-900
const DEFAULT_ACCENT = "#4f46e5"; // indigo-600

const TenantSettingsPage: React.FC = () => {
  const { tenantId } = useTenant();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);

  // Core info
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");

  // Branding
  const [logoUrl, setLogoUrl] = useState("");
  const [primaryColor, setPrimaryColor] = useState(DEFAULT_PRIMARY);
  const [accentColor, setAccentColor] = useState(DEFAULT_ACCENT);
  const [brokerageName, setBrokerageName] = useState("");

  // Contact
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  // ------ Load tenant -------

  useEffect(() => {
    const load = async () => {
      if (!tenantId) {
        setError("No tenantId available for this user.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const existing = await getTenantById(tenantId);

        if (existing) {
          setTenant(existing);
          setName(existing.name);
          setSlug(existing.slug);

          setLogoUrl(existing.logoUrl ?? "");
          setPrimaryColor(existing.primaryColor ?? DEFAULT_PRIMARY);
          setAccentColor(existing.accentColor ?? DEFAULT_ACCENT);
          setBrokerageName(existing.brokerageName ?? "");
          setContactEmail(existing.contactEmail ?? "");
          setContactPhone(existing.contactPhone ?? "");
        } else {
          const fallbackName =
            user?.email?.split("@")[0] ||
            user?.displayName ||
            `Tenant ${tenantId}`;

          setName(fallbackName);
          setSlug(tenantId);

          setLogoUrl("");
          setPrimaryColor(DEFAULT_PRIMARY);
          setAccentColor(DEFAULT_ACCENT);
          setBrokerageName("");
          setContactEmail(user?.email ?? "");
          setContactPhone("");
        }
      } catch (err: any) {
        console.error(err);
        setError(err.message ?? "Failed to load tenant settings.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [tenantId, user?.email, user?.displayName]);

  // ------ Save / upsert tenant -------

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantId) return;

    try {
      setSaving(true);
      setError(null);

      await upsertTenant(tenantId, {
        name: name.trim(),
        slug: slug.trim() || tenantId,
        ownerUserId: user?.uid ?? null,

        logoUrl: logoUrl.trim() || null,
        primaryColor: primaryColor || null,
        accentColor: accentColor || null,
        brokerageName: brokerageName.trim() || null,
        contactEmail: contactEmail.trim() || null,
        contactPhone: contactPhone.trim() || null,
      });

      const updated = await getTenantById(tenantId);
      setTenant(updated || null);
    } catch (err: any) {
      console.error(err);
      setError(err.message ?? "Failed to save tenant settings.");
    } finally {
      setSaving(false);
    }
  };

  if (!tenantId) {
    return (
      <div className="max-w-xl mx-auto px-4 py-6">
        <h1 className="text-xl font-semibold mb-2">Tenant Settings</h1>
        <p className="text-sm text-red-600">
          No tenant ID is associated with this session. Please contact
          support or an administrator.
        </p>
      </div>
    );
  }

  const previewPrimary = primaryColor || DEFAULT_PRIMARY;
  const previewAccent = accentColor || DEFAULT_ACCENT;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold text-gray-900">
          Tenant Settings
        </h1>
        <p className="text-sm text-gray-600">
          Configure the workspace identity (name, branding, and contact
          details) for this tenant.
        </p>
        <p className="mt-1 text-xs text-gray-500">
          Tenant ID:{" "}
          <span className="font-mono text-gray-800">{tenantId}</span>
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-gray-600">Loading tenant settings…</p>
      ) : (
        <>
          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-100 px-2 py-1 rounded">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="space-y-4 bg-white rounded-xl border border-gray-100 shadow-sm p-4 lg:col-span-2"
            >
              {/* Core info */}
              <div className="space-y-2">
                <h2 className="text-sm font-semibold text-gray-800">
                  Core Info
                </h2>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-700">
                    Tenant name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="border rounded px-2 py-1 text-sm"
                    placeholder="e.g. MW Commercial Realty"
                    required
                  />
                  <p className="text-[11px] text-gray-500">
                    Shown in owner dashboards and internal views.
                  </p>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-700">
                    Tenant slug
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="border rounded px-2 py-1 text-sm"
                    placeholder="e.g. mw-commercial"
                  />
                  <p className="text-[11px] text-gray-500">
                    URL-safe identifier (no spaces). You can keep this
                    equal to the tenant ID if you are not using URL-based
                    routing per tenant.
                  </p>
                </div>
              </div>

              {/* Branding */}
              <div className="space-y-2">
                <h2 className="text-sm font-semibold text-gray-800">
                  Branding
                </h2>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-700">
                    Logo URL
                  </label>
                  <input
                    type="text"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    className="border rounded px-2 py-1 text-sm"
                    placeholder="https://example.com/logo.png"
                  />
                  <p className="text-[11px] text-gray-500">
                    Provide a direct image URL (PNG, JPG, SVG). You can
                    host this on your own CDN or static hosting.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-gray-700">
                      Primary color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="h-8 w-10 border rounded"
                      />
                      <input
                        type="text"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="border rounded px-2 py-1 text-xs flex-1"
                        placeholder="#111827"
                      />
                    </div>
                    <p className="text-[11px] text-gray-500">
                      Used for headers and main accents.
                    </p>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-gray-700">
                      Accent color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={accentColor}
                        onChange={(e) => setAccentColor(e.target.value)}
                        className="h-8 w-10 border rounded"
                      />
                      <input
                        type="text"
                        value={accentColor}
                        onChange={(e) => setAccentColor(e.target.value)}
                        className="border rounded px-2 py-1 text-xs flex-1"
                        placeholder="#4f46e5"
                      />
                    </div>
                    <p className="text-[11px] text-gray-500">
                      Used for buttons and highlights.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-700">
                    Brokerage / brand name
                  </label>
                  <input
                    type="text"
                    value={brokerageName}
                    onChange={(e) => setBrokerageName(e.target.value)}
                    className="border rounded px-2 py-1 text-sm"
                    placeholder="e.g. MW Commercial Realty LLC"
                  />
                  <p className="text-[11px] text-gray-500">
                    Will be shown on public listing pages and lead forms.
                  </p>
                </div>
              </div>

              {/* Contact */}
              <div className="space-y-2">
                <h2 className="text-sm font-semibold text-gray-800">
                  Contact
                </h2>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-700">
                    Contact email
                  </label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="border rounded px-2 py-1 text-sm"
                    placeholder="info@your-brokerage.com"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-700">
                    Contact phone
                  </label>
                  <input
                    type="text"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="border rounded px-2 py-1 text-sm"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
              </div>

              {/* Existing plan/status summary if tenant loaded */}
              {tenant && (
                <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-600 mt-2">
                  <div>
                    <span className="font-semibold text-gray-700">
                      Plan:
                    </span>{" "}
                    {tenant.plan ?? "FREE"}
                  </div>
                  <div>
                    <span className="font-semibold text-gray-700">
                      Status:
                    </span>{" "}
                    {tenant.isActive === false ? "Inactive" : "Active"}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center px-4 py-1.5 text-sm font-medium rounded-md bg-gray-900 text-white hover:bg-black disabled:opacity-60"
                >
                  {saving ? "Saving…" : "Save settings"}
                </button>
              </div>
            </form>

            {/* Branding preview */}
            <div className="lg:col-span-1">
              <h2 className="text-sm font-semibold text-gray-800 mb-2">
                Preview
              </h2>
              <div className="rounded-xl border border-gray-200 shadow-sm overflow-hidden bg-white">
                <div
                  className="px-4 py-3 flex items-center gap-3"
                  style={{ backgroundColor: previewPrimary, color: "#ffffff" }}
                >
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt="Logo preview"
                      className="h-10 w-10 rounded-md object-contain bg-white/10"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-md bg-black/20 flex items-center justify-center text-xs font-semibold">
                      LOGO
                    </div>
                  )}
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold">
                      {brokerageName || name || "Your Brokerage Name"}
                    </span>
                    <span className="text-[11px] opacity-80">
                      Powered by your MLS SaaS
                    </span>
                  </div>
                </div>

                <div className="px-4 py-3 space-y-2 text-xs text-gray-700">
                  <div className="flex items-center justify-between">
                    <span>Primary color</span>
                    <span
                      className="inline-block h-4 w-10 rounded border"
                      style={{ backgroundColor: previewPrimary }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Accent color</span>
                    <span
                      className="inline-block h-4 w-10 rounded border"
                      style={{ backgroundColor: previewAccent }}
                    />
                  </div>

                  {(contactEmail || contactPhone) && (
                    <div className="border-t border-gray-100 pt-2 mt-2 space-y-1">
                      <div className="text-[11px] font-semibold text-gray-800">
                        Contact
                      </div>
                      {contactEmail && (
                        <div className="text-[11px] text-gray-700 truncate">
                          {contactEmail}
                        </div>
                      )}
                      {contactPhone && (
                        <div className="text-[11px] text-gray-700">
                          {contactPhone}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div
                  className="px-4 py-2 text-[11px] font-medium text-center"
                  style={{ backgroundColor: previewAccent, color: "#ffffff" }}
                >
                  Example CTA button using accent color
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default TenantSettingsPage;
