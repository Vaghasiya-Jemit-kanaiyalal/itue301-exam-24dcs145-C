import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { apiRequest } from '../api/client.js';

const SPECIALITIES = [
  {
    code: '01',
    name: 'Cardiology',
    summary:
      'Preventive cardiac screenings, ECG reviews, hypertension care, and long-term heart wellness.',
    hours: '09:00 – 12:30',
  },
  {
    code: '02',
    name: 'Dermatology',
    summary:
      'Evidence-based skin, hair, and allergy consultations with in-clinic and video follow-ups.',
    hours: '09:30 – 12:30',
  },
  {
    code: '03',
    name: 'Neurology',
    summary:
      'Dedicated evaluation for migraines, nerve pain, sleep disorders, and neurological recovery.',
    hours: '09:00 – 12:00',
  },
  {
    code: '04',
    name: 'Pediatrics',
    summary:
      'Gentle child wellness check-ups, immunization guidance, and growth monitoring for families.',
    hours: '09:00 – 12:30',
  },
];

const FALLBACK_DOCTORS = [
  {
    _id: 'cardiology-1',
    name: 'Dr. Ananya Sharma',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
    gender: 'female',
  },
  {
    _id: 'dermatology-2',
    name: 'Dr. Rohan Patel',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
    gender: 'male',
  },
  {
    _id: 'pediatrics-3',
    name: 'Dr. Meera Nair',
    specialization: 'Pediatrics',
    consultationFee: 600,
    isAvailable: true,
    gender: 'female',
  },
  {
    _id: 'orthopedics-4',
    name: 'Dr. Vikram Joshi',
    specialization: 'Orthopedics',
    consultationFee: 750,
    isAvailable: false,
    gender: 'male',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Choose Doctor',
    detail:
      'Browse specialists with transparent consultation fees and live clinic availability.',
  },
  {
    step: '02',
    title: 'Select Slot',
    detail:
      'Pick a morning window between 09:00 and 12:30 with zero double-booking conflicts.',
  },
  {
    step: '03',
    title: 'Confirm Appointment',
    detail:
      'Choose in-person or video (20% off) and receive your booking reference instantly.',
  },
];

function inferDoctorGender(doc) {
  if (doc.gender === 'female' || doc.gender === 'male') {
    return doc.gender;
  }
  const lower = String(doc.name || '').toLowerCase();
  if (/\b(ananya|meera|priya|sneha|kavita|neha|divya|pooja|riya|shreya)\b/.test(lower)) {
    return 'female';
  }
  return 'male';
}

function DoctorAvatarLogo({ gender }) {
  const isFemale = gender === 'female';

  return (
    <div
      style={{
        height: 180,
        backgroundColor: isFemale ? '#DCE8DF' : '#F8F6F0',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5rem',
        borderBottom: '1px solid #E8E3D9',
      }}
      aria-label={isFemale ? 'Female doctor icon' : 'Male doctor icon'}
    >
      <div
        style={{
          width: 92,
          height: 92,
          borderRadius: '50%',
          backgroundColor: '#FFFFFF',
          border: '2px solid #163D35',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {isFemale ? (
          <svg
            width="54"
            height="54"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Female hair silhouette */}
            <path
              d="M20 28C20 17 25 11 32 11C39 11 44 17 44 28V35H20V28Z"
              fill="#163D35"
            />
            {/* Face */}
            <circle cx="32" cy="25" r="9" fill="#F8F6F0" stroke="#163D35" strokeWidth="2.2" />
            {/* White coat shoulders */}
            <path
              d="M14 54C14 43 21 37 32 37C43 37 50 43 50 54"
              fill="#FFFFFF"
              stroke="#163D35"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Stethoscope */}
            <path
              d="M25 38V45C25 49 28 52 32 52C36 52 39 49 39 45V38"
              stroke="#D98262"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="32" cy="52" r="2.6" fill="#D98262" />
          </svg>
        ) : (
          <svg
            width="54"
            height="54"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Short hair */}
            <path
              d="M22 23C22 15.5 26 12 32 12C38 12 42 15.5 42 23"
              fill="#163D35"
            />
            {/* Face */}
            <circle cx="32" cy="25" r="9" fill="#F8F6F0" stroke="#163D35" strokeWidth="2.2" />
            {/* White coat shoulders + collar */}
            <path
              d="M14 54C14 43 21 37 32 37C43 37 50 43 50 54"
              fill="#FFFFFF"
              stroke="#163D35"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M27 37L32 44L37 37"
              stroke="#163D35"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Stethoscope */}
            <path
              d="M24 39V46C24 50 27.5 52.5 32 52.5C36.5 52.5 40 50 40 46V39"
              stroke="#D98262"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="40" cy="48" r="2.6" fill="#D98262" />
          </svg>
        )}
      </div>
      <span
        style={{
          fontSize: '0.74rem',
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: '#163D35',
        }}
      >
        {isFemale ? 'Specialist · Female' : 'Specialist · Male'}
      </span>
    </div>
  );
}

export default function LandingPage() {
  const [doctors, setDoctors] = useState(FALLBACK_DOCTORS);
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const el = document.getElementById(location.hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.hash]);

  useEffect(() => {
    let active = true;
    apiRequest('/doctors')
      .then((data) => {
        const list = Array.isArray(data) ? data : data.doctors || [];
        if (active && list.length > 0) {
          setDoctors(list);
        }
      })
      .catch(() => {
        // Keep fallback clinic roster when backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div style={{ backgroundColor: '#F8F6F0', color: '#252B29' }}>
      {/* Hero Section */}
      <section style={{ padding: '3.75rem 0 4.5rem' }}>
        <div className="ms-container ms-hero-grid">
          <div className="ms-fade-up">
            <span
              style={{
                display: 'inline-block',
                backgroundColor: '#DCE8DF',
                color: '#163D35',
                fontSize: '0.78rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                padding: '0.32rem 0.85rem',
                borderRadius: 9999,
                marginBottom: '1.25rem',
              }}
            >
              Multi-Speciality Clinic · Morning Slots 09:00 – 12:30
            </span>

            <h1
              className="ms-serif"
              style={{
                fontSize: 'clamp(2.5rem, 5vw, 3.9rem)',
                lineHeight: 1.07,
                fontWeight: 700,
                color: '#163D35',
                letterSpacing: '-0.025em',
                marginBottom: '1.25rem',
              }}
            >
              Healthcare, Without the Waiting.
            </h1>

            <p
              style={{
                fontSize: '1.08rem',
                color: '#5C6461',
                maxWidth: 490,
                marginBottom: '2rem',
                lineHeight: 1.65,
              }}
            >
              Book confirmed in-person or video consultations across Cardiology,
              Dermatology, Neurology, and Pediatrics—with real-time slot
              availability and transparent fees.
            </p>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link
                to="/book"
                className="ms-btn-primary"
                style={{ textDecoration: 'none', padding: '0.85rem 1.55rem' }}
              >
                Book Appointment
              </Link>
              <Link
                to="/#doctors"
                className="ms-btn-secondary"
                style={{ padding: '0.85rem 1.45rem' }}
              >
                Explore Doctors
              </Link>
            </div>
          </div>

          <div className="ms-hero-visual ms-fade-up-delay">
            <img
              src="/images/hero-consultation.jpg"
              alt="Doctor consulting with a patient at MediSlot clinic"
              className="ms-hero-photo"
            />

            <div className="ms-floating-panel">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '0.55rem',
                }}
              >
                <span
                  style={{
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    color: '#163D35',
                    textTransform: 'uppercase',
                  }}
                >
                  Next Morning Slot
                </span>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    backgroundColor: '#D98262',
                    color: '#FFFFFF',
                    padding: '0.16rem 0.55rem',
                    borderRadius: 9999,
                  }}
                >
                  Video 20% Off
                </span>
              </div>

              <div
                style={{
                  fontWeight: 700,
                  fontSize: '1.05rem',
                  color: '#163D35',
                }}
              >
                Today · 10:00 AM
              </div>
              <p style={{ fontSize: '0.85rem', color: '#5C6461', marginTop: 3 }}>
                Instant confirmation · Zero double-bookings
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Specialities Section (Asymmetric Editorial Split) */}
      <section
        id="specialities"
        style={{
          backgroundColor: '#FFFFFF',
          borderTop: '1px solid #E8E3D9',
          borderBottom: '1px solid #E8E3D9',
          padding: '4.5rem 0',
        }}
      >
        <div className="ms-container ms-editorial-split">
          <div>
            <span
              style={{
                fontSize: '0.78rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: '#D98262',
                textTransform: 'uppercase',
              }}
            >
              Clinical Departments
            </span>
            <h2
              className="ms-serif"
              style={{
                fontSize: 'clamp(2rem, 3.4vw, 2.75rem)',
                lineHeight: 1.15,
                color: '#163D35',
                marginTop: '0.6rem',
                marginBottom: '1rem',
              }}
            >
              Four core specialities under one calm roof.
            </h2>
            <p style={{ color: '#5C6461', fontSize: '0.98rem', maxWidth: 360 }}>
              Every department follows dedicated 30-minute appointment slots so
              you step in on time without crowded clinic queues.
            </p>
          </div>

          <div>
            {SPECIALITIES.map((item) => (
              <div key={item.name} className="ms-speciality-row">
                <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'baseline' }}>
                  <span
                    className="ms-serif"
                    style={{
                      fontSize: '1.25rem',
                      fontWeight: 700,
                      color: '#D98262',
                    }}
                  >
                    {item.code}
                  </span>
                  <div>
                    <h3
                      style={{
                        fontSize: '1.2rem',
                        fontWeight: 700,
                        color: '#163D35',
                        marginBottom: '0.25rem',
                      }}
                    >
                      {item.name}
                    </h3>
                    <p style={{ fontSize: '0.92rem', color: '#5C6461', maxWidth: 420 }}>
                      {item.summary}
                    </p>
                  </div>
                </div>

                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div
                    style={{
                      fontSize: '0.8rem',
                      color: '#5C6461',
                      marginBottom: '0.35rem',
                    }}
                  >
                    {item.hours}
                  </div>
                  <Link
                    to="/book"
                    style={{
                      fontSize: '0.88rem',
                      fontWeight: 700,
                      color: '#163D35',
                      textDecoration: 'none',
                    }}
                  >
                    Book →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Doctors Section */}
      <section id="doctors" style={{ padding: '4.75rem 0' }}>
        <div className="ms-container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: '1.5rem',
              flexWrap: 'wrap',
              marginBottom: '2.5rem',
            }}
          >
            <div>
              <span
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: '#D98262',
                  textTransform: 'uppercase',
                }}
              >
                Featured Specialists
              </span>
              <h2
                className="ms-serif"
                style={{
                  fontSize: 'clamp(2rem, 3.4vw, 2.75rem)',
                  lineHeight: 1.15,
                  color: '#163D35',
                  marginTop: '0.5rem',
                }}
              >
                Consult with trusted doctors.
              </h2>
            </div>

            <Link
              to="/book"
              className="ms-btn-secondary"
              style={{ padding: '0.65rem 1.2rem' }}
            >
              View Live Availability
            </Link>
          </div>

          <div className="ms-doctors-editorial">
            {doctors.slice(0, 4).map((doc) => (
              <article key={doc._id || doc.name} className="ms-doctor-feature">
                <DoctorAvatarLogo gender={inferDoctorGender(doc)} />

                <div style={{ padding: '1.15rem 1.2rem' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.4rem',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: '#D98262',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                      }}
                    >
                      {doc.specialization}
                    </span>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        padding: '0.15rem 0.5rem',
                        borderRadius: 9999,
                        backgroundColor:
                          doc.isAvailable === false ? '#EFECE6' : '#DCE8DF',
                        color: doc.isAvailable === false ? '#5C6461' : '#163D35',
                      }}
                    >
                      {doc.isAvailable === false ? 'Unavailable' : 'Available'}
                    </span>
                  </div>

                  <h3
                    style={{
                      fontSize: '1.08rem',
                      fontWeight: 700,
                      color: '#163D35',
                      marginBottom: '0.55rem',
                    }}
                  >
                    {doc.name}
                  </h3>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingTop: '0.6rem',
                      borderTop: '1px solid #E8E3D9',
                    }}
                  >
                    <div>
                      <strong style={{ color: '#163D35', fontSize: '1rem' }}>
                        ₹{doc.consultationFee}
                      </strong>
                      <span
                        style={{
                          display: 'block',
                          fontSize: '0.75rem',
                          color: '#5C6461',
                        }}
                      >
                        Video: ₹{Math.round(doc.consultationFee * 0.8)}
                      </span>
                    </div>

                    <Link
                      to="/book"
                      style={{
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        color: '#163D35',
                        textDecoration: 'none',
                      }}
                    >
                      Reserve →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section (Sage Green Band) */}
      <section
        style={{
          backgroundColor: '#DCE8DF',
          padding: '4.5rem 0',
        }}
      >
        <div className="ms-container">
          <div style={{ maxWidth: 540, marginBottom: '2.75rem' }}>
            <span
              style={{
                fontSize: '0.78rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: '#163D35',
                textTransform: 'uppercase',
              }}
            >
              How MediSlot Works
            </span>
            <h2
              className="ms-serif"
              style={{
                fontSize: 'clamp(1.9rem, 3.2vw, 2.6rem)',
                lineHeight: 1.15,
                color: '#163D35',
                marginTop: '0.45rem',
              }}
            >
              Three clear steps to your visit.
            </h2>
          </div>

          <div className="ms-steps-grid">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #C6D8CB',
                  borderRadius: 12,
                  padding: '1.6rem 1.5rem',
                }}
              >
                <span
                  className="ms-serif"
                  style={{
                    display: 'inline-block',
                    fontSize: '2.1rem',
                    fontWeight: 700,
                    color: '#D98262',
                    lineHeight: 1,
                    marginBottom: '0.9rem',
                  }}
                >
                  {item.step}
                </span>
                <h3
                  style={{
                    fontSize: '1.15rem',
                    fontWeight: 700,
                    color: '#163D35',
                    marginBottom: '0.45rem',
                  }}
                >
                  {item.title}
                </h3>
                <p style={{ fontSize: '0.92rem', color: '#5C6461' }}>
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          backgroundColor: '#163D35',
          color: '#DCE8DF',
          padding: '3.5rem 0 2.5rem',
        }}
      >
        <div className="ms-container">
          <div className="ms-footer-grid">
            <div>
              <div
                className="ms-serif"
                style={{
                  color: '#FFFFFF',
                  fontSize: '1.45rem',
                  fontWeight: 700,
                  marginBottom: '0.65rem',
                }}
              >
                MediSlot Clinic
              </div>
              <p style={{ fontSize: '0.92rem', maxWidth: 320, lineHeight: 1.6 }}>
                Multi-speciality outpatient care designed to eliminate register
                clashes and long morning clinic waits.
              </p>
            </div>

            <div>
              <h4
                style={{
                  color: '#FFFFFF',
                  fontSize: '0.9rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  marginBottom: '0.75rem',
                }}
              >
                Navigation
              </h4>
              <ul
                style={{
                  listStyle: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.45rem',
                  fontSize: '0.92rem',
                }}
              >
                <li>
                  <Link to="/" style={{ color: '#DCE8DF', textDecoration: 'none' }}>
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/#specialities" style={{ color: '#DCE8DF', textDecoration: 'none' }}>
                    Specialities
                  </Link>
                </li>
                <li>
                  <Link to="/#doctors" style={{ color: '#DCE8DF', textDecoration: 'none' }}>
                    Doctors
                  </Link>
                </li>
                <li>
                  <Link to="/book" style={{ color: '#DCE8DF', textDecoration: 'none' }}>
                    Book Appointment
                  </Link>
                </li>
                <li>
                  <Link to="/login" style={{ color: '#DCE8DF', textDecoration: 'none' }}>
                    Patient & Doctor Login
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4
                style={{
                  color: '#FFFFFF',
                  fontSize: '0.9rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  marginBottom: '0.75rem',
                }}
              >
                Contact
              </h4>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.45rem',
                  fontSize: '0.92rem',
                }}
              >
                <span>14 Care Avenue, Anand, Gujarat</span>
                <span>care@medislot.clinic</span>
                <span>+91 2692 555 140</span>
                <span style={{ color: '#D98262', fontWeight: 600 }}>
                  Mon – Sat · 09:00 – 12:30
                </span>
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: '2.5rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid rgba(220, 232, 223, 0.2)',
              fontSize: '0.84rem',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <span>© 2026 MediSlot Multi-Speciality Clinic</span>
            <span>In-Person & Video Consultations</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
