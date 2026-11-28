
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Account.css';

function Account() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);

  const [error, setError] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch booking history
  const fetchBookings = async (userId, token) => {
    setBookingLoading(true);
    setBookingError('');

    try {
      const response = await fetch(
        `http://localhost:8080/bookings/user/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Unable to load booking history.');
      }

      const data = await response.json();
      setBookings(data);

    } catch (err) {
      setBookingError(err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  // Fetch customer details and booking history
  useEffect(() => {
    const fetchAccount = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        navigate('/login');
        return;
      }

      try {
        const response = await fetch(
          'http://localhost:8080/users/me',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (response.status === 401) {
          localStorage.removeItem('token');
          navigate('/login');
          return;
        }

        if (!response.ok) {
          throw new Error('Unable to load account details.');
        }

        const userData = await response.json();
        setUser(userData);

        await fetchBookings(userData.userId, token);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAccount();
  }, [navigate]);

  // Cancel booking
  const handleCancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel Booking #${bookingId}?`
    );

    if (!confirmed) {
      return;
    }

    const token = localStorage.getItem('token');

    if (!token) {
      navigate('/login');
      return;
    }

    setCancellingId(bookingId);
    setBookingError('');
    setSuccessMessage('');

    try {
      const response = await fetch(
        `http://localhost:8080/bookings/${bookingId}/cancel`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
        return;
      }

      if (!response.ok) {
        throw new Error('Unable to cancel this booking.');
      }

      setSuccessMessage(
        `Booking #${bookingId} cancelled successfully.`
      );

      await fetchBookings(user.userId, token);

    } catch (err) {
      setBookingError(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="account-page">
        Loading account...
      </div>
    );
  }

  if (error) {
    return (
      <div className="account-page">
        <div className="account-card">
          <h2>{error}</h2>
          <button onClick={handleLogout}>
            Sign in again
          </button>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="account-page">

      <div className="account-container">

        {/* Customer Details */}
        <section className="account-card">

          <h1>My Account</h1>

          <p className="account-subtitle">
            Welcome to Starlight Stays & Resorts
          </p>

          <div className="account-details">

            <div>
              <span>Customer ID</span>
              <strong>{user.userId}</strong>
            </div>

            <div>
              <span>Full Name</span>
              <strong>{user.name}</strong>
            </div>

            <div>
              <span>Email Address</span>
              <strong>{user.email}</strong>
            </div>

          </div>

          <button onClick={() => navigate('/')}>
            Back to Home
          </button>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            Logout
          </button>

        </section>

        {/* Booking History */}
        <section className="booking-history">

          <h2>My Booking History</h2>

          <p className="account-subtitle">
            View and manage your reservations.
          </p>

          {successMessage && (
            <p style={{ color: '#16804a', margin: '15px 0' }}>
              {successMessage}
            </p>
          )}

          {bookingError && (
            <p className="booking-error">
              {bookingError}
            </p>
          )}

          {bookingLoading && (
            <p>Loading bookings...</p>
          )}

          {!bookingLoading &&
            !bookingError &&
            bookings.length === 0 && (
              <div className="empty-bookings">
                <h3>No bookings yet</h3>
                <p>Your reservations will appear here.</p>
              </div>
            )}

          {!bookingLoading && bookings.length > 0 && (

            <div className="booking-list">

              {bookings.map((booking) => (

                <article
                  className="booking-item"
                  key={booking.bookingId}
                >

                  <div className="booking-heading">

                    <h3>
                      Booking #{booking.bookingId}
                    </h3>

                    <span
                      className={`booking-status ${
                        booking.status?.toLowerCase()
                      }`}
                    >
                      {booking.status}
                    </span>

                  </div>

                  <div className="booking-info">

                    <p>
                      <strong>Room ID:</strong>{' '}
                      {booking.roomId}
                    </p>

                    <p>
                      <strong>Check-in:</strong>{' '}
                      {booking.checkInDate}
                    </p>

                    <p>
                      <strong>Check-out:</strong>{' '}
                      {booking.checkOutDate}
                    </p>

                  </div>

                  {booking.status === 'CONFIRMED' && (

                    <button
                      type="button"
                      className="logout-button"
                      disabled={cancellingId !== null}
                      onClick={() =>
                        handleCancelBooking(booking.bookingId)
                      }
                    >
                      {cancellingId === booking.bookingId
                        ? 'Cancelling...'
                        : 'Cancel Booking'}
                    </button>

                  )}

                </article>

              ))}

            </div>

          )}

        </section>

      </div>

    </div>
  );
}

export default Account;
