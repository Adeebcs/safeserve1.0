"use client";

import { useEffect, useState } from "react";
import HelperHeader from '@/components/HelperHeader';
import ChangePassword from '@/components/ChangePassword';
import HelperFooter from '@/components/HelperFooter';
import { userFetchJson } from '@/lib/userFetch';

const MESSAGE_TYPES = [
  { value: "enquiry", label: "Enquiry" },
  { value: "feedback", label: "Feedback" },
  { value: "complaint", label: "Complaint" },
];

export default function HelperContactUsPage() {
  const [contactInfo, setContactInfo] = useState<any>(null);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    mobile: "",
    email: "",
    type: "enquiry",
    orderId: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [showChangePassword, setShowChangePassword] = useState(false);

  useEffect(() => {
    userFetchJson("/api/contact-info")
      .then((data) => {
        if (data.success) setContactInfo(data.contactInfo);
      })
      .catch((error) => {
        console.error('Failed to fetch contact info:', error);
      });
  }, []);

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setSuccess("");
    setError("");
    try {
      const data = await userFetchJson("/api/contact", {
        method: "POST",
        body: JSON.stringify(form),
      });
      if (data.success) {
        setSuccess("Your message has been posted. Thank you!");
        setForm({
          firstName: "",
          lastName: "",
          mobile: "",
          email: "",
          type: "enquiry",
          orderId: "",
          message: "",
        });
      } else {
        setError(data.error || "Failed to post message");
      }
    } catch (err: any) {
      setError("Failed to post message");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <HelperHeader showChangePassword={showChangePassword} setShowChangePassword={setShowChangePassword} />
      {showChangePassword && (
        <ChangePassword onClose={() => setShowChangePassword(false)} />
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 flex items-center justify-center">
        <div className="w-full max-w-5xl bg-white rounded-lg shadow-lg flex flex-col md:flex-row overflow-hidden my-12">
          {/* Left: Contact Info */}
          <div className="md:w-1/2 bg-indigo-50 p-8 flex flex-col justify-center">
            <h2 className="text-2xl font-bold text-indigo-700 mb-6">Get In Touch With Us Now!</h2>
            {contactInfo && (
              <div className="space-y-6">
                <div>
                  <div className="font-semibold text-gray-700 flex items-center mb-1">
                    <span className="material-icons mr-2">call</span> Phone Number
                  </div>
                  <div className="text-lg text-gray-900">{contactInfo.phone}</div>
                </div>
                <div>
                  <div className="font-semibold text-gray-700 flex items-center mb-1">
                    <span className="material-icons mr-2">email</span> Email
                  </div>
                  <div className="text-gray-900">
                    {contactInfo.email.map((em: string, idx: number) => (
                      <div key={idx}>{em}</div>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-gray-700 flex items-center mb-1">
                    <span className="material-icons mr-2">location_on</span> Location
                  </div>
                  <div className="text-gray-900">{contactInfo.location}</div>
                </div>
              </div>
            )}
          </div>
          {/* Right: Contact Form */}
          <div className="md:w-1/2 p-8">
            <h2 className="text-2xl font-bold text-indigo-700 mb-6">Contact Us</h2>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="flex space-x-4">
                <input
                  type="text"
                  name="firstName"
                  placeholder="First Name *"
                  value={form.firstName}
                  onChange={handleChange}
                  className="w-1/2 p-2 border rounded text-black placeholder-gray-500"
                  required
                />
                <input
                  type="text"
                  name="lastName"
                  placeholder="Last Name *"
                  value={form.lastName}
                  onChange={handleChange}
                  className="w-1/2 p-2 border rounded text-black placeholder-gray-500"
                  required
                />
              </div>
              <div className="flex space-x-4">
                <input
                  type="text"
                  name="mobile"
                  placeholder="Mobile No *"
                  value={form.mobile}
                  onChange={handleChange}
                  className="w-1/2 p-2 border rounded text-black placeholder-gray-500"
                  required
                />
                <input
                  type="email"
                  name="email"
                  placeholder="Email ID *"
                  value={form.email}
                  onChange={handleChange}
                  className="w-1/2 p-2 border rounded text-black placeholder-gray-500"
                  required
                />
              </div>
              <div className="flex space-x-4">
                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  className="w-1/2 p-2 border rounded text-black"
                  required
                >
                  {MESSAGE_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
                <input
                  type="text"
                  name="orderId"
                  placeholder="Order ID (optional)"
                  value={form.orderId}
                  onChange={handleChange}
                  className="w-1/2 p-2 border rounded text-black placeholder-gray-500"
                />
              </div>
              <textarea
                name="message"
                placeholder="Message *"
                value={form.message}
                onChange={handleChange}
                className="w-full p-2 border rounded min-h-[100px] text-black placeholder-gray-500"
                required
              />
              {success && <div className="text-green-600 text-sm">{success}</div>}
              {error && <div className="text-red-600 text-sm">{error}</div>}
              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded disabled:opacity-50"
                disabled={loading}
              >
                {loading ? "Submitting..." : "Submit"}
              </button>
            </form>
          </div>
        </div>
      </div>
      <HelperFooter />
    </div>
  );
} 