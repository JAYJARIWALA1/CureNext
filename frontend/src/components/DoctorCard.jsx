import React from 'react';
import { Link } from 'react-router-dom';

const DoctorCard = ({ doctor, priority, context }) => {
  const initials = doctor.name
    ?.replace(/^Dr\.?\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .map((name) => name[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className="doctor-card"
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}
    >
      {/* Priority Badge */}
      {priority && (
        <div className="doctor-priority">
          ⚡ Priority availability
        </div>
      )}

      {/* Doctor Header */}
      <Link
        to={`/doctors/${doctor._id}`}
        state={context}
        style={{
          color: 'inherit',
          textDecoration: 'none',
        }}
      >
        <div className="doctor-card-header">

          {/* Avatar */}
          <div className="doctor-card-avatar">
            {initials || 'DR'}
          </div>

          {/* Name + Specialty */}
          <div style={{ minWidth: 0 }}>
            <div className="doctor-name-row">
              <h3 className="doctor-card-name">
                {doctor.name}
              </h3>

              <span className="doctor-verified">
                ✓
              </span>
            </div>

            <div className="doctor-card-specialty">
              {doctor.specialty}
            </div>
          </div>

        </div>
      </Link>

      {/* Doctor Stats */}
      <div className="doctor-stats">

        <div className="doctor-stat">
          <span className="doctor-stat-icon">★</span>

          <div>
            <strong>{doctor.rating ?? '—'}</strong>
            <span> rating</span>
          </div>
        </div>

        <div className="doctor-stat">
          <span className="doctor-stat-icon">+</span>

          <div>
            <strong>{doctor.experienceYears ?? 0}</strong>
            <span> yrs exp.</span>
          </div>
        </div>

        <div className="doctor-stat">
          <span className="doctor-stat-icon">₹</span>

          <div>
            <strong>{doctor.fee ?? '—'}</strong>
            <span> fee</span>
          </div>
        </div>

      </div>

      {/* Qualification */}
      <div className="doctor-qualification">
        <span>QUALIFICATION</span>

        <strong>
          {doctor.qualification || 'Not listed'}
        </strong>
      </div>

      {/* Availability */}
      <div className="doctor-availability-preview">

        <div className="doctor-availability-label">
          AVAILABLE
        </div>

        <div className="doctor-days">
          {doctor.availability?.length > 0 ? (
            doctor.availability
              .slice(0, 3)
              .map((item) => (
                <span key={item.day}>
                  {item.day}
                </span>
              ))
          ) : (
            <small>No availability listed</small>
          )}
        </div>

      </div>

      {/* Buttons */}
      <div className="doctor-card-actions">

        <Link
          to={`/doctors/${doctor._id}`}
          state={context}
          className="btn btn-outline doctor-profile-btn"
        >
          View profile
        </Link>

        <Link
          to={`/book/${doctor._id}`}
          state={context}
          className="btn btn-primary doctor-book-btn"
        >
          Book appointment
        </Link>

      </div>

    </div>
  );
};

export default DoctorCard;