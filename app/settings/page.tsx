
"use client";

import { useState } from "react";
import {
  Store,
  Wallet,
  Database,
  Info,
  Save,
} from "lucide-react";

import "./settings.css";

export default function SettingsPage() {
  const [businessName, setBusinessName] = useState("Outfy Wears");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");

  const [currency, setCurrency] = useState("INR");
  const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");

  const handleSave = () => {
    alert("Settings will be connected to the database in the next step.");
  };

  return (
    <div className="settings-page">

      <div className="settings-header">
        <div>
          <p className="settings-eyebrow">PREFERENCES</p>
          <h1>Settings</h1>
          <p>Manage your business information and preferences.</p>
        </div>
      </div>

      {/* Business Information */}

      <section className="settings-card">
        <div className="settings-card-heading">
          <div className="settings-icon">
            <Store size={20} />
          </div>
          <div>
            <h3>Business Information</h3>
            <p>Update your clothing business details.</p>
          </div>
        </div>

        <div className="settings-form-grid">

          <div className="settings-field">
            <label>Business Name</label>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Enter business name"
            />
          </div>

          <div className="settings-field">
            <label>Owner Name</label>
            <input
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Enter owner name"
            />
          </div>

          <div className="settings-field">
            <label>Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter phone number"
            />
          </div>

          <div className="settings-field">
            <label>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email address"
            />
          </div>

          <div className="settings-field full-width">
            <label>Business Address</label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter business address"
              rows={3}
            />
          </div>

        </div>

        <div className="settings-card-footer">
          <button onClick={handleSave}>
            <Save size={16} />
            Save Information
          </button>
        </div>
      </section>

      {/* Currency and Format */}

      <section className="settings-card">
        <div className="settings-card-heading">
          <div className="settings-icon">
            <Wallet size={20} />
          </div>
          <div>
            <h3>Currency & Format</h3>
            <p>Choose how amounts and dates appear.</p>
          </div>
        </div>

        <div className="settings-form-grid">

          <div className="settings-field">
            <label>Currency</label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              <option value="INR">Indian Rupee (₹)</option>
              <option value="USD">US Dollar ($)</option>
              <option value="GBP">British Pound (£)</option>
              <option value="AUD">Australian Dollar (A$)</option>
            </select>
          </div>

          <div className="settings-field">
            <label>Date Format</label>
            <select
              value={dateFormat}
              onChange={(e) => setDateFormat(e.target.value)}
            >
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </select>
          </div>

        </div>

        <div className="settings-card-footer">
          <button onClick={handleSave}>
            <Save size={16} />
            Save Preferences
          </button>
        </div>
      </section>

      {/* Data Management */}

      <section className="settings-card">
        <div className="settings-card-heading">
          <div className="settings-icon">
            <Database size={20} />
          </div>
          <div>
            <h3>Data Management</h3>
            <p>Manage and export your business records.</p>
          </div>
        </div>

        <div className="settings-info-row">
          <div>
            <h4>Export Business Data</h4>
            <p>Download your sales, stock and expense records.</p>
          </div>
          <span className="settings-coming-soon">Coming soon</span>
        </div>
      </section>

      {/* About */}

      <section className="settings-card">
        <div className="settings-card-heading">
          <div className="settings-icon">
            <Info size={20} />
          </div>
          <div>
            <h3>About Outfy Wears</h3>
            <p>Application information.</p>
          </div>
        </div>

        <div className="settings-about">
          <div>
            <span>Application Name</span>
            <strong>Outfy Wears</strong>
          </div>
          <div>
            <span>Version</span>
            <strong>1.0.0</strong>
          </div>
          <div>
            <span>Application Type</span>
            <strong>Clothing Business Manager</strong>
          </div>
        </div>
      </section>

    </div>
  );
}
