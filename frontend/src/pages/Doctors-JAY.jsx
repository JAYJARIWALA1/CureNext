import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../api/api.js';
import DoctorCard from '../components/DoctorCard.jsx';
import UrgencyBanner from '../components/UrgencyBanner.jsx';
import EmergencyActions from '../components/EmergencyActions.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

const Doctors = () => {
  const location = useLocation();
  const context = location.state || {};
  const { t } = useLanguage();

  const { specialty, condition, urgency, symptoms } = context;

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterText, setFilterText] = useState(specialty || '');

  useEffect(() => {
    setLoading(true);
    setError('');

    api.getDoctors(specialty)
      .then((data) => {
        setDoctors(data.doctors || []);
      })
      .catch((err) => {
        setError(
          err.message || 'Could not load doctors. Is the backend running?'
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, [specialty]);

  const handleSearch = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError('');

    try {
      const data = await api.getDoctors(filterText);
      setDoctors(data.doctors || []);
    } catch (err) {
      setError(err.message || 'Could not search doctors.');
    } finally {
      setLoading(false);
    }
  };

  // Severe cases are shown in priority mode.
  const isPriorityMode = urgency === 'Severe';

  const sortedDoctors = isPriorityMode
    ? [...doctors].sort(
        (a, b) =>
          (b.availability?.length || 0) -
          (a.availability?.length || 0)
      )
    : doctors;

  return (
    <div className="page doctor-page">
      <div className="container">

        {/* Header */}
        <div style={{ marginBottom: 8 }}>
          <div className="section-eyebrow">
            CureNext · Doctors
          </div>

          <h1
            style={{
              fontSize: 34,
              marginBottom: 8,
              letterSpacing: '-0.025em',
            }}
          >
            {specialty
              ? `Find your ${specialty}`
              : t('findDoctor')}
          </h1>

          <p
            className="muted"
            style={{
              maxWidth: 650,
              fontSize: 15,
              lineHeight: 1.65,
            }}
          >
            Browse qualified specialists and choose a doctor
            based on experience, rating and availability.
          </p>
        </div>

        {/* Symptom result */}
        {condition && (
          <div
            className="card"
            style={{
              marginTop: 22,
              marginBottom: 20,
              padding: '15px 18px',
              background: 'var(--surface-sunk)',
            }}
          >
            <div className="muted" style={{ fontSize: 12 }}>
              RECOMMENDED FOR YOUR SYMPTOM CHECK
            </div>

            <div
              style={{
                marginTop: 5,
                fontWeight: 600,
                color: 'var(--text)',
              }}
            >
              {condition}
            </div>

            {symptoms?.length > 0 && (
              <div
                className="muted"
                style={{
                  marginTop: 5,
                  fontSize: 13,
                }}
              >
                Symptoms: {symptoms.join(', ')}
              </div>
            )}
          </div>
        )}

        {/* Urgency */}
        {urgency && (
          <div style={{ marginBottom: 20 }}>
            <UrgencyBanner urgency={urgency} />
          </div>
        )}

        {/* Emergency */}
        {urgency === 'Severe' && (
          <EmergencyActions
            condition={condition}
            onFindDoctorsClick={() =>
              window.scrollTo({
                top: 400,
                behavior: 'smooth',
              })
            }
          />
        )}

        {/* Search */}
        <div
          style={{
            marginTop: 26,
            marginBottom: 28,
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 19,
              fontWeight: 600,
              marginBottom: 10,
            }}
          >
            {t('doctors')}
          </div>

          <form
            onSubmit={handleSearch}
            style={{
              display: 'flex',
              gap: 10,
              maxWidth: 620,
            }}
          >
            <input
              placeholder={`${t('doctors')} / specialty`}
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              style={{
                flex: 1,
                minWidth: 0,
              }}
            />

            <button
              type="submit"
              className="btn btn-primary"
            >
              {t('doctors')}
            </button>
          </form>
        </div>

        {/* Result heading */}
        {!loading && !error && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 15,
              gap: 12,
            }}
          >
            <div>
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 20,
                  fontWeight: 600,
                }}
              >
                Available doctors
              </span>

              <span
                className="muted"
                style={{
                  marginLeft: 9,
                  fontSize: 13,
                }}
              >
                {sortedDoctors.length}{' '}
                {sortedDoctors.length === 1
                  ? 'doctor'
                  : 'doctors'}
              </span>
            </div>

            {isPriorityMode && (
              <span className="badge badge-severe">
                Priority care
              </span>
            )}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="alert alert-severe">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="doctor-loading">
            <p className="muted">
              Finding available doctors...
            </p>
          </div>
        )}

        {/* Empty */}
        {!loading &&
          !error &&
          sortedDoctors.length === 0 && (
            <div className="doctor-empty">
              <div
                style={{
                  fontSize: 32,
                  marginBottom: 10,
                }}
              >
                🩺
              </div>

              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  marginBottom: 7,
                }}
              >
                No doctors found
              </h3>

              <p className="muted">
                Try searching for a different specialty.
              </p>
            </div>
          )}

        {/* Doctors */}
        {!loading && sortedDoctors.length > 0 && (
          <div
            className="grid-2"
            style={{
              gridTemplateColumns:
                'repeat(auto-fill, minmax(290px, 1fr))',
            }}
          >
            {sortedDoctors.map((doc, index) => (
              <DoctorCard
                key={doc._id}
                doctor={doc}
                priority={
                  isPriorityMode && index === 0
                }
                context={context}
              />
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default Doctors;
