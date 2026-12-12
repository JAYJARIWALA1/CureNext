import React, { useEffect, useState } from 'react';
import { api } from '../api/api.js';
import { useLanguage } from '../context/LanguageContext.jsx';

const emptyForm = { name: '', relationship: '', phone: '', email: '' };
const phonePattern = /^\+?[0-9][0-9\s().-]{6,23}$/;
const isValidPhone = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '');
  return phonePattern.test(String(phone || '').trim()) && !/^([0-9])\1+$/.test(digits);
};

const EmergencyContacts = () => {
  const { t } = useLanguage();
  const [contacts, setContacts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadContacts = () => {
    setLoading(true);
    api.getEmergencyContacts()
      .then((data) => setContacts(data.contacts || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(loadContacts, []);

  const handleChange = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const resetForm = () => { setForm(emptyForm); setEditingId(null); };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(''); setSuccess(''); setSaving(true);
    if (!isValidPhone(form.phone)) {
      setError('Please enter a real phone number, not a repeated placeholder number.');
      setSaving(false);
      return;
    }
    try {
      if (editingId) {
        await api.updateEmergencyContact(editingId, form);
        setSuccess('Emergency contact updated.');
      } else {
        await api.addEmergencyContact(form);
        setSuccess('Emergency contact added.');
      }
      resetForm();
      loadContacts();
    } catch (err) { setError(err.message); } finally { setSaving(false); }
  };

  const editContact = (contact) => {
    if (!isValidPhone(contact.phone)) {
      setError('This saved contact has an invalid phone number. Delete it and add a reachable number.');
      return;
    }
    setEditingId(contact._id);
    setForm({ name: contact.name, relationship: contact.relationship, phone: contact.phone, email: contact.email || '' });
    setError(''); setSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const removeContact = async (contact) => {
    if (!window.confirm(`Remove ${contact.name} from your emergency contacts?`)) return;
    setError(''); setSuccess('');
    try { await api.deleteEmergencyContact(contact._id); setSuccess('Emergency contact removed.'); loadContacts(); }
    catch (err) { setError(err.message); }
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 850 }}>
        <div className="section-eyebrow">CureNext · Safety</div>
        <h1 style={{ fontSize: 38 }}>{t('contactsTitle')}</h1>
        <p className="muted" style={{ maxWidth: 680, margin: '14px 0 26px' }}>Save people you trust so their phone numbers are ready when you use the emergency guidance flow. Contacts are private to your account.</p>

        {error && <div className="alert alert-severe">{error}</div>}
        {success && <div className="alert alert-mild">{success}</div>}

        <form className="card" onSubmit={handleSubmit} style={{ marginBottom: 28 }}>
          <h2 style={{ fontSize: 22, marginBottom: 18 }}>{editingId ? t('edit') : t('addContact')}</h2>
          <div className="grid-2">
            <div className="field"><label htmlFor="contact-name">Name</label><input id="contact-name" name="name" value={form.name} onChange={handleChange} maxLength={80} required /></div>
            <div className="field"><label htmlFor="contact-relationship">Relationship</label><input id="contact-relationship" name="relationship" value={form.relationship} onChange={handleChange} placeholder="e.g. Parent, partner" maxLength={50} required /></div>
          </div>
          <div className="grid-2">
            <div className="field"><label htmlFor="contact-phone">Phone number</label><input id="contact-phone" name="phone" type="tel" value={form.phone} onChange={handleChange} pattern="[+0-9][0-9 () .-]{6,23}" placeholder="+91 98765 43210" required /><small className="field-hint">Use a reachable number. Repeated placeholder numbers are not accepted.</small></div>
            <div className="field"><label htmlFor="contact-email">Email (optional)</label><input id="contact-email" name="email" type="email" value={form.email} onChange={handleChange} maxLength={254} /></div>
          </div>
          <div className="flex gap-8" style={{ flexWrap: 'wrap' }}>
            <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Add contact'}</button>
            {editingId && <button type="button" className="btn btn-outline" onClick={resetForm}>Cancel</button>}
          </div>
        </form>

        <div className="flex justify-between items-center" style={{ marginBottom: 13 }}><h2 style={{ fontSize: 23 }}>Saved contacts</h2><span className="badge badge-neutral">{contacts.length} / 10</span></div>
        {loading && <p className="muted">Loading contacts…</p>}
        {!loading && contacts.length === 0 && <div className="card center"><p className="muted">No emergency contacts saved yet.</p></div>}
        {!loading && contacts.length > 0 && <div className="contact-grid">{contacts.map((contact) => <div className="card contact-card" key={contact._id}><div><h3>{contact.name}</h3><span className="badge badge-neutral">{contact.relationship}</span></div><a className="contact-phone" href={`tel:${contact.phone}`}>{contact.phone}</a>{contact.email && <a className="muted contact-email" href={`mailto:${contact.email}`}>{contact.email}</a>}<div className="flex gap-8"><a className="btn btn-primary btn-sm" href={`tel:${contact.phone}`}>Call</a><button className="btn btn-outline btn-sm" onClick={() => editContact(contact)}>Edit</button><button className="btn btn-danger btn-sm" onClick={() => removeContact(contact)}>Delete</button></div></div>)}</div>}
      </div>
    </div>
  );
};

export default EmergencyContacts;
