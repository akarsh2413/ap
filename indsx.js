 // Data Storage
        let users = JSON.parse(localStorage.getItem('users')) || [];
        let bookings = JSON.parse(localStorage.getItem('bookings')) || [];
        let currentUser = JSON.parse(sessionStorage.getItem('currentUser')) || null;
        let selectedService = null;
        let selectedVehicleType = 'car';

        // Ensure default admin exists
        if (!users.some(u => u.role === 'admin' && u.email === 'admin@autocare.com')) {
            users.push({
                id: 1,
                name: 'Admin',
                email: 'admin@autocare.com',
                password: 'admin123',
                phone: '9999999999',
                role: 'admin'
            });
            localStorage.setItem('users', JSON.stringify(users));
        }

        // Services Data
        const services = {
            car: [
                { id: 'c1', name: 'Basic Service', price: 1999, description: 'Oil change, filter replacement' },
                { id: 'c2', name: 'Full Service', price: 3999, description: 'Complete checkup & maintenance' },
                { id: 'c3', name: 'AC Service', price: 2499, description: 'AC cleaning & gas refill' },
                { id: 'c4', name: 'Wheel Alignment', price: 1499, description: 'All wheels alignment' },
                { id: 'c5', name: 'Body Wash', price: 499, description: 'Complete exterior cleaning' },
                { id: 'c6', name: 'Engine Tune-up', price: 4999, description: 'Complete engine optimization' }
            ],
            bike: [
                { id: 'b1', name: 'Basic Service', price: 799, description: 'Oil change, chain lubrication' },
                { id: 'b2', name: 'Full Service', price: 1499, description: 'Complete maintenance' },
                { id: 'b3', name: 'Chain Cleaning', price: 399, description: 'Chain clean & lube' },
                { id: 'b4', name: 'Brake Service', price: 899, description: 'Brake pad replacement' },
                { id: 'b5', name: 'Body Wash', price: 199, description: 'Bike wash & polish' },
                { id: 'b6', name: 'Engine Tune-up', price: 2499, description: 'Engine optimization' }
            ]
        };

        // Initialize
        document.addEventListener('DOMContentLoaded', function() {
            if (currentUser) {
                if (currentUser.role === 'admin') {
                    showAdminDashboard();
                } else {
                    showUserDashboard();
                }
            }

            // Set minimum date to today
            const today = new Date().toISOString().split('T')[0];
            if (document.getElementById('serviceDate')) {
                document.getElementById('serviceDate').setAttribute('min', today);
            }
        });

        // Auth Tab Switching
        function switchAuthTab(tab) {
            const loginForm = document.getElementById('loginForm');
            const registerForm = document.getElementById('registerForm');
            const tabs = document.querySelectorAll('.tab-btn');

            tabs.forEach(t => t.classList.remove('active'));

            if (tab === 'login') {
                loginForm.classList.remove('hidden');
                registerForm.classList.add('hidden');
                tabs[0].classList.add('active');
            } else {
                loginForm.classList.add('hidden');
                registerForm.classList.remove('hidden');
                tabs[1].classList.add('active');
            }
        }

        // Login
        document.getElementById('loginForm').addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            const role = document.getElementById('loginRole').value;

            const user = users.find(u => u.email === email && u.password === password && u.role === role);

            if (user) {
                currentUser = user;
                sessionStorage.setItem('currentUser', JSON.stringify(user));
                
                if (role === 'admin') {
                    showAdminDashboard();
                } else {
                    showUserDashboard();
                }
            } else {
                alert('Invalid credentials!');
            }
        });

        // Register
        document.getElementById('registerForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('regEmail').value;
            
            // Check if user already exists
            if (users.find(u => u.email === email)) {
                alert('User already exists with this email!');
                return;
            }
            
            const newUser = {
                id: Date.now(),
                name: document.getElementById('regName').value,
                email: email,
                password: document.getElementById('regPassword').value,
                phone: document.getElementById('regPhone').value,
                role: document.getElementById('regRole').value
            };

            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));
            
            alert('Registration successful! Please login.');
            switchAuthTab('login');
            document.getElementById('registerForm').reset();
        });

        // Show User Dashboard
        function showUserDashboard() {
            document.getElementById('authScreen').style.display = 'none';
            document.getElementById('userDashboard').classList.add('active');
            document.getElementById('userName').textContent = currentUser.name;
            loadUserBookings();

            // Notify if any booking is completed
            const completed = bookings.filter(b => b.userId === currentUser.id && b.status === 'completed');
            if (completed.length > 0) {
                alert('Your vehicle service is complete! Please collect your vehicle.');
            }
        }

        // Show Admin Dashboard
        function showAdminDashboard() {
            document.getElementById('authScreen').style.display = 'none';
            document.getElementById('adminDashboard').classList.add('active');
            document.getElementById('adminName').textContent = currentUser.name;
            loadAdminData();
        }

        // Logout
        function logout() {
            sessionStorage.removeItem('currentUser');
            currentUser = null;
            location.reload();
        }

        // Select Vehicle Type
        function selectVehicleType(type) {
            selectedVehicleType = type;
            const btns = document.querySelectorAll('.vehicle-btn');
            btns.forEach(btn => btn.classList.remove('active'));
            event.target.classList.add('active');
            loadServices();
        }

        // Open Booking Modal
        function openBookingModal() {
            document.getElementById('bookingModal').classList.add('active');
            loadServices();
        }

        // Close Booking Modal
        function closeBookingModal() {
            document.getElementById('bookingModal').classList.remove('active');
            document.getElementById('bookingForm').reset();
            selectedService = null;
            document.getElementById('bookingAlert').innerHTML = '';
        }

        // Load Services
        function loadServices() {
            const grid = document.getElementById('servicesGrid');
            grid.innerHTML = '';
            
            services[selectedVehicleType].forEach(service => {
                const card = document.createElement('div');
                card.className = 'service-card';
                card.innerHTML = `
                    <div class="service-name">${service.name}</div>
                    <div class="service-price">₹${service.price}</div>
                    <div class="service-desc">${service.description}</div>
                `;
                card.onclick = function() {
                    document.querySelectorAll('.service-card').forEach(c => c.classList.remove('selected'));
                    card.classList.add('selected');
                    selectedService = service;
                };
                grid.appendChild(card);
            });
        }

        // Book Service
        document.getElementById('bookingForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (!selectedService) {
                showBookingAlert('Please select a service!', 'error');
                return;
            }

            const booking = {
                id: 'BK' + Date.now(),
                userId: currentUser.id,
                userName: currentUser.name,
                userEmail: currentUser.email,
                userPhone: currentUser.phone,
                vehicleType: selectedVehicleType,
                vehicleModel: document.getElementById('vehicleModel').value,
                vehicleNumber: document.getElementById('vehicleNumber').value,
                serviceDate: document.getElementById('serviceDate').value,
                service: selectedService.name,
                serviceId: selectedService.id,
                amount: selectedService.price,
                notes: document.getElementById('additionalNotes').value,
                status: 'pending',
                bookingDate: new Date().toLocaleDateString()
            };

            bookings.push(booking);
            localStorage.setItem('bookings', JSON.stringify(bookings));
            
            showBookingAlert('Booking created successfully!', 'success');
            setTimeout(() => {
                closeBookingModal();
                loadUserBookings();
            }, 1500);
        });

        // Show Booking Alert
        function showBookingAlert(message, type) {
            const alert = document.getElementById('bookingAlert');
            alert.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
        }

        // Load User Bookings
        function loadUserBookings() {
            const userBookings = bookings.filter(b => b.userId === currentUser.id);
            document.getElementById('userBookingCount').textContent = userBookings.length;
            
            const tbody = document.getElementById('userBookingsTable');
            tbody.innerHTML = '';

            userBookings.reverse().forEach(booking => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${booking.id}</td>
                    <td>${booking.vehicleType === 'car' ? '🚗' : '🏍️'} ${booking.vehicleModel}<br><small>${booking.vehicleNumber}</small></td>
                    <td>${booking.service}</td>
                    <td>${booking.serviceDate}</td>
                    <td>₹${booking.amount}</td>
                    <td><span class="status-badge status-${booking.status}">${booking.status.toUpperCase()}</span></td>
                    <td>
                        <div class="action-buttons">
                            ${
                                booking.status === 'pending' ? `
                                    <button class="btn-small btn-edit" onclick="editBooking('${booking.id}')">Edit</button>
                                    <button class="btn-small btn-delete" onclick="deleteBooking('${booking.id}')">Cancel</button>
                                    <button class="btn-small btn-accept" onclick="trackBooking('${booking.id}')">Track</button>
                                ` : booking.status === 'accepted' ? `
                                    <button class="btn-small btn-accept" onclick="trackBooking('${booking.id}')">Track</button>
                                ` : booking.status === 'completed' ? `
                                    <span style="color: #28a745; font-weight: bold;">Ready for Pickup</span>
                                    ${booking.notice ? `<div class="alert alert-success" style="margin-top:8px;">Notice: ${booking.notice}</div>` : ''}
                                ` : '<span style="color: #999;">No actions</span>'
                            }
                        </div>
                    </td>
                `;
                tbody.appendChild(row);
            });
        }

        // Edit Booking
        function editBooking(bookingId) {
            const booking = bookings.find(b => b.id === bookingId);
            if (booking) {
                document.getElementById('editBookingId').value = booking.id;
                document.getElementById('editServiceDate').value = booking.serviceDate;
                document.getElementById('editAdditionalNotes').value = booking.notes;
                document.getElementById('editBookingModal').classList.add('active');
            }
        }

        // Close Edit Booking Modal
        function closeEditBookingModal() {
            document.getElementById('editBookingModal').classList.remove('active');
        }

        // Update Booking
        document.getElementById('editBookingForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const bookingId = document.getElementById('editBookingId').value;
            const booking = bookings.find(b => b.id === bookingId);
            
            if (booking) {
                booking.serviceDate = document.getElementById('editServiceDate').value;
                booking.notes = document.getElementById('editAdditionalNotes').value;
                
                localStorage.setItem('bookings', JSON.stringify(bookings));
                alert('Booking updated successfully!');
                closeEditBookingModal();
                loadUserBookings();
            }
        });

        // Delete Booking
        function deleteBooking(bookingId) {
            if (confirm('Are you sure you want to cancel this booking?')) {
                bookings = bookings.filter(b => b.id !== bookingId);
                localStorage.setItem('bookings', JSON.stringify(bookings));
                loadUserBookings();
            }
        }

        // Open Profile Modal
        function openProfileModal() {
            document.getElementById('profileName').value = currentUser.name;
            document.getElementById('profileEmail').value = currentUser.email;
            document.getElementById('profilePhone').value = currentUser.phone;
            document.getElementById('profileModal').classList.add('active');
        }

        // Close Profile Modal
        function closeProfileModal() {
            document.getElementById('profileModal').classList.remove('active');
            document.getElementById('profileAlert').innerHTML = '';
        }

        // Update Profile
        document.getElementById('profileForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            currentUser.name = document.getElementById('profileName').value;
            currentUser.email = document.getElementById('profileEmail').value;
            currentUser.phone = document.getElementById('profilePhone').value;
            
            // Update in users array
            const userIndex = users.findIndex(u => u.id === currentUser.id);
            if (userIndex !== -1) {
                users[userIndex] = currentUser;
                localStorage.setItem('users', JSON.stringify(users));
                sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
            }
            
            const alert = document.getElementById('profileAlert');
            alert.innerHTML = '<div class="alert alert-success">Profile updated successfully!</div>';
            
            setTimeout(() => {
                closeProfileModal();
                document.getElementById('userName').textContent = currentUser.name;
            }, 1500);
        });

        // Load Admin Data
        function loadAdminData() {
            // Statistics
            document.getElementById('totalBookings').textContent = bookings.length;
            document.getElementById('pendingBookings').textContent = bookings.filter(b => b.status === 'pending').length;
            document.getElementById('acceptedBookings').textContent = bookings.filter(b => b.status === 'accepted').length;
            document.getElementById('totalUsers').textContent = users.filter(u => u.role === 'user').length;

            // All Bookings
            const tbody = document.getElementById('adminBookingsTable');
            tbody.innerHTML = '';

            bookings.slice().reverse().forEach(booking => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${booking.id}</td>
                    <td>${booking.userName}<br><small>${booking.userEmail}</small></td>
                    <td>${booking.vehicleType === 'car' ? '🚗' : '🏍️'} ${booking.vehicleModel}<br><small>${booking.vehicleNumber}</small></td>
                    <td>${booking.service}</td>
                    <td>${booking.serviceDate}</td>
                    <td>₹${booking.amount}</td>
                    <td><span class="status-badge status-${booking.status}">${booking.status.toUpperCase()}</span></td>
                    <td>
                        <div class="action-buttons">
                            ${booking.status === 'pending' ? `
                                <button class="btn-small btn-accept" onclick="acceptBooking('${booking.id}')">Accept</button>
                                <button class="btn-small btn-reject" onclick="rejectBooking('${booking.id}')">Reject</button>
                            ` : booking.status === 'accepted' ? `
                                <button class="btn-small btn-accept" onclick="completeBooking('${booking.id}')">Complete</button>
                            ` : '<span style="color: #999;">No actions</span>'}
                        </div>
                    </td>
                `;
                tbody.appendChild(row);
            });

            // Load Users
            loadUsersTable();
        }

        // Load Users Table
        function loadUsersTable() {
            const tbody = document.getElementById('usersTable');
            tbody.innerHTML = '';

            users.forEach(user => {
                const userBookings = bookings.filter(b => b.userId === user.id);
                let actions = '';
                if (user.role !== 'user') {
                    actions = `<button class="btn-small btn-delete" onclick="deleteUser('${user.id}')">Delete</button>`;
                }
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${user.name}</td>
                    <td>${user.email}</td>
                    <td>${user.phone}</td>
                    <td>${userBookings.length}</td>
                    <td>${actions}</td>
                `;
                tbody.appendChild(row);
            });
        }

        // Delete User
        function deleteUser(userId) {
            if (confirm('Are you sure you want to delete this user?')) {
                users = users.filter(u => u.id != userId);
                localStorage.setItem('users', JSON.stringify(users));
                loadUsersTable();
            }
        }

        // Accept Booking
        function acceptBooking(bookingId) {
            const booking = bookings.find(b => b.id === bookingId);
            if (booking) {
                booking.status = 'accepted';
                localStorage.setItem('bookings', JSON.stringify(bookings));
                loadAdminData();
            }
        }

        // Reject Booking
        function rejectBooking(bookingId) {
            if (confirm('Are you sure you want to reject this booking?')) {
                const booking = bookings.find(b => b.id === bookingId);
                if (booking) {
                    booking.status = 'rejected';
                    localStorage.setItem('bookings', JSON.stringify(bookings));
                    loadAdminData();
                }
            }
        }

        // Complete Booking
        function completeBooking(bookingId) {
            const booking = bookings.find(b => b.id === bookingId);
            if (booking) {
                const notice = prompt('Enter any notice for the user (optional):');
                booking.status = 'completed';
                booking.notice = notice || '';
                localStorage.setItem('bookings', JSON.stringify(bookings));
                loadAdminData();
            }
        }

        function trackBooking(bookingId) {
            const booking = bookings.find(b => b.id === bookingId);
            if (booking) {
                let msg = `Booking Status: ${booking.status.toUpperCase()}\nService Date: ${booking.serviceDate}`;
                if (booking.status === 'accepted') msg += '\nYour vehicle is being serviced.';
                if (booking.status === 'pending') msg += '\nWaiting for admin approval.';
                alert(msg);
            }
        }