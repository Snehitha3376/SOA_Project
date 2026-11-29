import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
import {
  Menu,
  X,
  ArrowRight,
  ArrowUpRight,
  MapPin,
  CalendarDays,
  Users,
  Star,
  Waves,
  Utensils,
  Flower2,
  Wifi
} from 'lucide-react';

import './App.css';

function Home() {
  const navigate = useNavigate();

  // Navigation and authentication
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem('token'))
  );

  // Search fields
  const [destination, setDestination] = useState('All destinations');
  const [guests, setGuests] = useState('2 Adults');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');

  // Room and booking states
  const [rooms, setRooms] = useState([]);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [searched, setSearched] = useState(false);

  const [roomLoading, setRoomLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);

  const [bookingRoomId, setBookingRoomId] = useState(null);
  const [bookingMessage, setBookingMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-');

  const propertyImages = [
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1000',
    'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1000',
    'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=1000'
  ];

  // Fetch rooms from Room Service
  useEffect(() => {
    const fetchRooms = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        setRoomLoading(false);
        setBookingMessage('Please sign in to view rooms and make reservations.');
        setMessageType('error');
        return;
      }

      try {
        const response = await fetch(
          'http://localhost:8080/rooms',
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (response.status === 401) {
          localStorage.removeItem('token');
          setIsLoggedIn(false);
          throw new Error('Your session has expired. Please sign in again.');
        }

        if (!response.ok) {
          throw new Error('Unable to retrieve rooms.');
        }

        const data = await response.json();

        setRooms(data);
      } catch (error) {
        setBookingMessage(error.message);
        setMessageType('error');
      } finally {
        setRoomLoading(false);
      }
    };

    fetchRooms();
  }, []);

  // Search and check room availability
  const handleSearch = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem('token');

    if (!token) {
      navigate('/login');
      return;
    }

    if (!checkIn || !checkOut || checkIn >= checkOut) {
      alert('Check-out date must be after check-in date.');
      return;
    }

    setSearchLoading(true);
    setSearched(false);
    setAvailableRooms([]);
    setBookingMessage('');

    try {
      const results = await Promise.all(
        rooms.map(async (room) => {
          const response = await fetch(
            `http://localhost:8080/rooms/${room.roomId}/availability?checkInDate=${checkIn}&checkOutDate=${checkOut}`,
            {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          );

          if (response.status === 401) {
            throw new Error('Your session has expired. Please sign in again.');
          }

          if (!response.ok) {
            throw new Error(
              `Availability check failed for room ${room.roomId}.`
            );
          }

          const available = await response.json();

          return {
            ...room,
            available
          };
        })
      );

      setAvailableRooms(results);
      setSearched(true);

      document.getElementById('properties')?.scrollIntoView({
        behavior: 'smooth'
      });

    } catch (error) {
      setBookingMessage(error.message);
      setMessageType('error');
    } finally {
      setSearchLoading(false);
    }
  };

  // Create booking
  const handleBooking = async (room) => {
    const token = localStorage.getItem('token');

    if (!token) {
      navigate('/login');
      return;
    }

    if (!checkIn || !checkOut || checkIn >= checkOut) {
      alert('Please select valid check-in and check-out dates.');
      return;
    }

    setBookingRoomId(room.roomId);
    setBookingMessage('');

    try {
      // Retrieve authenticated customer details
      const userResponse = await fetch(
        'http://localhost:8080/users/me',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (userResponse.status === 401) {
        localStorage.removeItem('token');
        setIsLoggedIn(false);
        navigate('/login');
        return;
      }

      if (!userResponse.ok) {
        throw new Error('Unable to retrieve customer details.');
      }

      const user = await userResponse.json();

      // Create reservation
      const response = await fetch(
        '${API_URL}/bookings',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            userId: user.userId,
            roomId: room.roomId,
            checkInDate: checkIn,
            checkOutDate: checkOut
          })
        }
      );

      const data = await response.json().catch(() => ({}));

      if (response.status === 401) {
        localStorage.removeItem('token');
        setIsLoggedIn(false);
        navigate('/login');
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
          data.detail ||
          (response.status === 409
            ? 'This room has already been booked for these dates.'
            : 'Unable to create booking.')
        );
      }

      alert(
        `Booking confirmed successfully!\nBooking ID: ${data.bookingId}`
      );

      navigate('/account');

    } catch (error) {
      setBookingMessage(error.message);
      setMessageType('error');
    } finally {
      setBookingRoomId(null);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    navigate('/');
  };

  return (
    <main>

      {/* Announcement */}
      <div className="announcement">
        A world of exceptional stays awaits you.

        <span>
          Discover our collection <ArrowRight size={13} />
        </span>
      </div>

      {/* Navigation */}
      <header className="navbar">

        <Link to="/" className="brand">
          <span className="brand-mark">S</span>

          <span>
            <strong>STARLIGHT</strong>
            <small>STAYS & RESORTS</small>
          </span>
        </Link>

        <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>

          <a href="#home" onClick={() => setMenuOpen(false)}>
            Home
          </a>

          <a href="#properties" onClick={() => setMenuOpen(false)}>
            Our stays
          </a>

          <a href="#experiences" onClick={() => setMenuOpen(false)}>
            Experiences
          </a>

          <a href="#about" onClick={() => setMenuOpen(false)}>
            Our story
          </a>

        </nav>

        <div className="nav-actions">

          {isLoggedIn ? (
            <>
              <Link to="/account" className="login-link">
                My Account
              </Link>

              <button
                type="button"
                className="nav-button"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="login-link">
                Sign in
              </Link>

              <Link to="/register" className="nav-button">
                Join us <ArrowUpRight size={15} />
              </Link>
            </>
          )}

        </div>

        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

      </header>

      {/* Hero */}
      <section className="hero" id="home">

        <div className="hero-overlay"></div>

        <div className="hero-content">

          <div className="eyebrow">
            <span></span>
            THE ART OF EXCEPTIONAL STAYS
          </div>

          <h1>
            Find your place
            <br />
            <em>in the extraordinary.</em>
          </h1>

          <p>
            Thoughtfully curated destinations, remarkable experiences,
            and moments that stay with you forever.
          </p>

          <a href="#properties" className="hero-link">
            Explore our collection <ArrowRight size={17} />
          </a>

        </div>

        <div className="hero-caption">
          <span>01 / 03</span>
          <span>THE ART OF SLOW LIVING</span>
        </div>

        <div className="hero-side-note">
          EXPERIENCE MORE. EXPECT NOTHING LESS.
        </div>

      </section>

      {/* Booking Search */}
      <section className="search-section">

        <form className="booking-search" onSubmit={handleSearch}>

          <div className="search-field">
            <MapPin size={19} />

            <label>
              DESTINATION

              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              >
                <option>All destinations</option>
                <option>Hyderabad</option>
                <option>Goa</option>
                <option>Munnar</option>
              </select>
            </label>
          </div>

          <div className="search-field">
            <CalendarDays size={19} />

            <label>
              CHECK IN

              <input
                type="date"
                value={checkIn}
                min={todayString}
                onChange={(e) => setCheckIn(e.target.value)}
                required
              />
            </label>
          </div>

          <div className="search-field">
            <CalendarDays size={19} />

            <label>
              CHECK OUT

              <input
                type="date"
                value={checkOut}
                min={checkIn || todayString}
                onChange={(e) => setCheckOut(e.target.value)}
                required
              />
            </label>
          </div>

          <div className="search-field guests-field">
            <Users size={19} />

            <label>
              GUESTS

              <select
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
              >
                <option>1 Adult</option>
                <option>2 Adults</option>
                <option>3 Adults</option>
                <option>4 Adults</option>
              </select>
            </label>
          </div>

          <button
            type="submit"
            className="search-button"
            disabled={searchLoading || roomLoading}
          >
            {searchLoading
              ? 'Checking...'
              : 'Find a stay'}
            <ArrowRight size={17} />
          </button>

        </form>

      </section>

      {/* Introduction */}
      <section className="intro-section" id="about">

        <div className="section-kicker">
          WELCOME TO STARLIGHT
        </div>

        <h2>
          Not just a destination.
          <br />
          <em>A feeling you'll remember.</em>
        </h2>

        <p>
          We believe the best journeys are made of meaningful moments.
          Discover handpicked stays where thoughtful hospitality meets
          extraordinary surroundings.
        </p>

      </section>

      {/* Dynamic Room Listings */}
      <section className="properties-section" id="properties">

        <div className="section-heading">

          <div>
            <div className="section-kicker">
              CURATED FOR YOU
            </div>

            <h2>
              Discover our <em>stays.</em>
            </h2>
          </div>

          <a href="#properties" className="view-all">
            Explore all rooms <ArrowUpRight size={17} />
          </a>

        </div>

        {bookingMessage && (
          <p
            style={{
              color: messageType === 'error' ? '#a33d35' : '#174b3b',
              margin: '15px 0'
            }}
          >
            {bookingMessage}
          </p>
        )}

        {roomLoading && (
          <p>Loading rooms from Starlight...</p>
        )}

        {!roomLoading && rooms.length === 0 && (
          <p>
            No rooms available to display. Sign in or try again later.
          </p>
        )}

        {searchLoading && (
          <p>Checking availability for your selected dates...</p>
        )}

        {!searchLoading && searched && availableRooms.length === 0 && (
          <p>No rooms were returned for your search.</p>
        )}

        <div className="property-grid">

          {(searched ? availableRooms : rooms).map((room, index) => (

            <article className="property-card" key={room.roomId}>

              <div className="property-image">

                <img
                  src={propertyImages[index % propertyImages.length]}
                  alt={room.roomType}
                />

                <span className="property-number">
                  #{room.roomId}
                </span>

                <span className="property-arrow">
                  <ArrowUpRight size={19} />
                </span>

              </div>

              <div className="property-info">

                <div>

                  <span className="property-type">
                    {room.roomType}
                  </span>

                  <h3>
                    Room #{room.roomId}
                  </h3>

                  <p>
                    <MapPin size={14} />
                    Starlight Stays & Resorts
                  </p>

                  {searched && (
                    <p>
                      {room.available
                        ? 'Available for selected dates'
                        : 'Not available for selected dates'}
                    </p>
                  )}

                  {!searched && (
                    <p>
                      {room.availabilityStatus}
                    </p>
                  )}

                </div>

                <div className="property-price">

                  <strong>
                    ₹{Number(room.price).toLocaleString('en-IN')}
                  </strong>

                  <span>/ night</span>

                </div>

              </div>

              <button
                type="button"
                className="search-button"
                disabled={
                  !searched ||
                  !room.available ||
                  bookingRoomId !== null
                }
                onClick={() => handleBooking(room)}
              >

                {bookingRoomId === room.roomId
                  ? 'Booking...'
                  : !searched
                    ? 'Check dates first'
                    : room.available
                      ? 'Book Now'
                      : 'Unavailable'}

              </button>

            </article>

          ))}

        </div>

      </section>

      {/* Experiences */}
      <section className="experience-section" id="experiences">

        <div className="experience-image"></div>

        <div className="experience-content">

          <div className="section-kicker">
            BEYOND THE ORDINARY
          </div>

          <h2>
            Every detail.
            <br />
            <em>Thoughtfully considered.</em>
          </h2>

          <p>
            From rejuvenating wellness rituals to unforgettable dining,
            experience hospitality designed around you.
          </p>

          <div className="amenities">

            <span><Waves /> Wellness & Spa</span>
            <span><Utensils /> Fine Dining</span>
            <span><Flower2 /> Curated Experiences</span>
            <span><Wifi /> Modern Comfort</span>

          </div>

          <a href="#properties" className="dark-link">
            Discover the experience <ArrowRight size={17} />
          </a>

        </div>

      </section>

      {/* Quote */}
      <section className="quote-section">

        <div className="quote-stars">
          <Star />
          <Star />
          <Star />
          <Star />
          <Star />
        </div>

        <h2>
          “The world is full of places.
          <br />
          <em>Find the one that feels like yours.”</em>
        </h2>

        <span>THE STARLIGHT PHILOSOPHY</span>

      </section>

      {/* Footer */}
      <footer className="footer">

        <div className="footer-brand">

          <Link to="/" className="brand">

            <span className="brand-mark">S</span>

            <span>
              <strong>STARLIGHT</strong>
              <small>STAYS & RESORTS</small>
            </span>

          </Link>

          <p>
            Exceptional stays. Meaningful journeys.
            <br />
            Memories made to last.
          </p>

        </div>

        <div className="footer-column">

          <strong>EXPLORE</strong>

          <a href="#properties">Our stays</a>
          <a href="#experiences">Experiences</a>
          <a href="#about">Our story</a>

        </div>

        <div className="footer-column">

          <strong>GUEST SERVICES</strong>

          {isLoggedIn ? (
            <>
              <Link to="/account">My Account</Link>

              <button
                type="button"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Sign in</Link>
              <Link to="/register">Create account</Link>
            </>
          )}

          <a href="#home">Back to top</a>

        </div>

        <div className="footer-bottom">

          © 2026 STARLIGHT STAYS & RESORTS

          <span>MADE FOR THE LOVE OF TRAVEL.</span>

        </div>

      </footer>

    </main>
  );
}

export default Home;
