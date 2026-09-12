import React, { useEffect, useState } from 'react';
import {
  useParams,
  useLocation,
  Link,
} from 'react-router-dom';

import { api } from '../api/api.js';

const DoctorProfile = () => {
  const { id } = useParams();
  const location = useLocation();
  const context = location.state || {};

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');

    api.getDoctorById(id)
      .then((data) => {
        setDoctor(data.doctor);
      })
      .catch((err) => {
        setError(
          err.message || 'Could not load doctor details.'
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  /* Loading */
  if (loading) {
    return (
      <div className="page doctor-profile">
        <div className="container doctor-loading">
          <p className="muted">
            Loading doctor profile...
          </p>
        </div>
      </div>
    );
  }

  /* Error */
  if (error) {
    return (
      <div className="page doctor-profile">
        <div
          className="container"
          style={{ maxWidth: 700 }}
        >
          <div className="alert alert-severe">
            {error}
          </div>
        </div>
      </div>
    );
  }

  if (!doctor) return null;

  /* Initials */
  const initials = doctor.name
    ?.replace(/^Dr\.?\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .map((name) => name[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="page doctor-profile">
      <div
        className="container"
        style={{ maxWidth: 760 }}
      >

        {/* Page heading */}
        <div
          className="section-eyebrow"
          style={{ marginBottom: 10 }}
        >
          CareCompass · Doctor Profile
        </div>

        {/* Main Card */}
        <div
          className="card doctor-profile-card"
          style={{ padding: 28 }}
        >

          {/* Doctor Header */}
          <div className="doctor-profile-header">

            <div className="doctor-profile-avatar">
              {initials}
            </div>

            <div style={{ minWidth: 0 }}>
              <h1 className="doctor-profile-name">
                {doctor.name}
              </h1>

              <div className="doctor-profile-specialty">
                {doctor.specialty}
              </div>

              <div
                className="doctor-verified"
                style={{ marginTop: 9 }}
              >
                ✓ Verified specialist
              </div>
            </div>

          </div>

          {/* Basic information */}
          <div className="doctor-info-grid">

            <div className="doctor-info-item">
              <div className="doctor-info-label">
                Qualification
              </div>

              <div className="doctor-info-value">
                {doctor.qualification || 'Not listed'}
              </div>
            </div>

            <div className="doctor-info-item">
              <div className="doctor-info-label">
                Experience
              </div>

              <div className="doctor-info-value">
                {doctor.experienceYears ?? 0} years
              </div>
            </div>

            <div className="doctor-info-item">
              <div className="doctor-info-label">
                Patient rating
              </div>

              <div className="doctor-info-value">
                <span className="doctor-rating-star">
                  ★
                </span>{' '}
                {doctor.rating ?? '—'} / 5
              </div>
            </div>

            <div className="doctor-info-item">
              <div className="doctor-info-label">
                Consultation fee
              </div>

              <div className="doctor-info-value">
                ₹{doctor.fee ?? '—'}
              </div>
            </div>

          </div>

          {/* Clinic */}
          <div className="doctor-address">

            <div className="doctor-address-label">
              Clinic address
            </div>

            <div className="doctor-address-text">
              {doctor.address || 'Address not listed'}
            </div>

          </div>

          {/* Availability */}
          <div className="doctor-availability">

            <div className="availability-title">
              Available days & slots
            </div>

            {doctor.availability?.length > 0 ? (
              doctor.availability.map((availability) => (
                <div
                  key={availability.day}
                  className="availability-row"
                >
                  <span className="availability-day">
                    {availability.day}
                  </span>

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 7,
                    }}
                  >
                    {availability.slots?.map(
                      (slot, index) => (
                        <React.Fragment key={slot}>
                          {index > 0 && (
                            <span
                              className="muted"
                              style={{ opacity: 0.6 }}
                            >
                              ·
                            </span>
                          )}

                          <span className="availability-slot">
                            {slot}
                          </span>
                        </React.Fragment>
                      )
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p
                className="muted"
                style={{ fontSize: 14 }}
              >
                No availability listed.
              </p>
            )}

          </div>

        </div>

        {/* Booking CTA */}
        <Link
          to={`/book/${doctor._id}`}
          state={context}
          className="btn btn-primary btn-block doctor-profile-book"
        >
          Book appointment with {doctor.name}
        </Link>

        <p
          className="muted"
          style={{
            textAlign: 'center',
            fontSize: 12,
            marginTop: 12,
          }}
        >
          Choose a convenient available slot for your
          consultation.
        </p>

      </div>
    </div>
  );
};

export default DoctorProfile;