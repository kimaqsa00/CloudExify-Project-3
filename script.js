document.addEventListener("DOMContentLoaded", () => {

    const SUPABASE_URL = 'https://hqkswanjumxqybrgaqus.supabase.co';
    const SUPABASE_ANON_KEY = 'sb_publishable_kanWXvQRFy349eaHKzBoUA_GPZn5uGy';
    const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const logoutBtn = document.getElementById("logoutBtn");
    const userArea = document.getElementById("userArea");
    const userName = document.getElementById("userName");

  
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            once: true,
            offset: 100
        });
    }

  
    const loadingScreen = document.getElementById("loading-screen");
    setTimeout(() => {
        if(loadingScreen) loadingScreen.classList.add("fade-out");
    }, 500);

  
    window.addEventListener("scroll", () => {
        const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        const progressBar = document.getElementById("progressBar");
        if(progressBar) progressBar.style.width = scrolled + "%";
    });

    
    const navbar = document.getElementById("mainNavbar");
    const backToTopBtn = document.getElementById("backToTop");

    window.addEventListener("scroll", () => {
        if (window.scrollY > 100) {
            if(navbar) navbar.classList.add("shadow-lg");
            if(backToTopBtn) backToTopBtn.style.display = "flex";
        } else {
            if(navbar) navbar.classList.remove("shadow-lg");
            if(backToTopBtn) backToTopBtn.style.display = "none";
        }
    });

    if(backToTopBtn) {
        backToTopBtn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    const counters = document.querySelectorAll(".counter");
    let counted = false;

    window.addEventListener("scroll", () => {
        const firstCounter = document.querySelector(".counter");
        if (firstCounter) {
            const statsSection = firstCounter.getBoundingClientRect();
            if (statsSection.top < window.innerHeight && !counted) {
                counters.forEach(counter => {
                    const target = +counter.getAttribute("data-target");
                    let count = 0;
                    const speed = target / 60;

                    const updateCount = () => {
                        count += speed;
                        if (count < target) {
                            counter.innerText = Math.ceil(count);
                            setTimeout(updateCount, 25);
                        } else {
                            counter.innerText = target;
                        }
                    };
                    updateCount();
                });
                counted = true;
            }
        }
    });

    const baSlider = document.getElementById("baSlider");
    const baBeforeWrapper = document.querySelector(".ba-before-wrapper");
    const baHandle = document.getElementById("baHandle");

    if (baSlider) {
        baSlider.addEventListener("input", (e) => {
            const sliderVal = e.target.value;
            if(baBeforeWrapper) baBeforeWrapper.style.width = sliderVal + "%";
            if(baHandle) baHandle.style.left = sliderVal + "%";
        });
    }

    if (document.querySelector(".testimonialSwiper") && typeof Swiper !== 'undefined') {
        new Swiper(".testimonialSwiper", {
            slidesPerView: 1,
            spaceBetween: 30,
            loop: true,
            autoplay: {
                delay: 3500,
                disableOnInteraction: false,
            },
            pagination: {
                el: ".swiper-pagination",
                clickable: true,
            },
            breakpoints: {
                768: { slidesPerView: 2 },
                1024: { slidesPerView: 3 }
            }
        });
    }

    const darkModeToggle = document.getElementById("darkModeToggle");
    const htmlElement = document.documentElement;
    if (darkModeToggle) {
        const icon = darkModeToggle.querySelector("i");

        darkModeToggle.addEventListener("click", () => {
            if (htmlElement.getAttribute("data-theme") === "dark") {
                htmlElement.removeAttribute("data-theme");
                if(icon) icon.className = "fa-solid fa-moon fs-5";
                localStorage.setItem("theme", "light");
            } else {
                htmlElement.setAttribute("data-theme", "dark");
                if(icon) icon.className = "fa-solid fa-sun fs-5";
                localStorage.setItem("theme", "dark");
            }
        });

        const savedTheme = localStorage.getItem("theme");
        if (savedTheme === "dark") {
            htmlElement.setAttribute("data-theme", "dark");
            if(icon) icon.className = "fa-solid fa-sun fs-5";
        }
    }

    const appointmentForm = document.getElementById("appointmentForm");
    const successCard = document.getElementById("successCard");
    const resetFormBtn = document.getElementById("resetFormBtn");

    if (appointmentForm) {
        appointmentForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const submitBtn = appointmentForm.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn ? submitBtn.innerHTML : 'Submit';

            if(submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = 'Submitting... <i class="fa-solid fa-spinner fa-spin ms-2"></i>';
            }

            const getValue = (...selectors) => {
                for (let selector of selectors) {
                    let el = document.getElementById(selector) || 
                             document.querySelector(`[name="${selector}"]`) || 
                             document.querySelector(selector);
                    if (el && el.value.trim() !== "") {
                        return el.value.trim();
                    }
                }
                return "";
            };

            const formData = {
                full_name: getValue("fullName", "name", "full_name", "input[type='text']"),
                email: getValue("email", "input[type='email']"),
                phone: getValue("phone", "tel", "input[type='tel']"),
                service: getValue("service", "procedure", "select"),
                appointment_date: getValue("appointmentDate", "preferredDate", "date", "input[type='date']") || null,
                message: getValue("message", "additionalNotes", "notes", "textarea")
            };

            try {
              
                const { data, error } = await supabase
                    .from('appointments')
                    .insert([formData]);

                if (error) throw error;

                appointmentForm.style.display = "none";
                if(successCard) successCard.classList.remove("d-none");

            
                if(document.getElementById("appointmentsTableBody")) {
                    fetchAppointments();
                }

            } catch (err) {
                console.error("Supabase Insert Error:", err.message);
                alert("Appointment submit karne mein error aaya: " + err.message);
            } finally {
                if(submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnText;
                }
            }
        });

        if(resetFormBtn) {
            resetFormBtn.addEventListener("click", () => {
                appointmentForm.reset();
                if(successCard) successCard.classList.add("d-none");
                appointmentForm.style.display = "block";
            });
        }
    }

    if (registerForm) {
        registerForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const name = document.getElementById("registerName")?.value;
            const email = document.getElementById("registerEmail")?.value;
            const password = document.getElementById("registerPassword")?.value;

            const { error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        name: name
                    }
                }
            });

            if (error) {
                alert(error.message);
                return;
            }

            alert("Registration Successful! Please Login.");
            registerForm.reset();

            const loginTab = document.getElementById("login-tab");
            if(loginTab && typeof bootstrap !== 'undefined') {
                bootstrap.Tab.getOrCreateInstance(loginTab).show();
            }
        });
    }

    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const email = document.getElementById("loginEmail")?.value;
            const password = document.getElementById("loginPassword")?.value;

            const { error } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (error) {
                alert(error.message);
            } else {
                const authModalEl = document.getElementById("authModal");
                if(authModalEl && typeof bootstrap !== 'undefined') {
                    const modalInstance = bootstrap.Modal.getInstance(authModalEl);
                    if(modalInstance) modalInstance.hide();
                }
                loginForm.reset();
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener("click", async () => {
            await supabase.auth.signOut();
            location.reload();
        });
    }

    async function loadUser() {
        const { data: { session } } = await supabase.auth.getSession();

        if (session) {
            document.querySelector("[data-bs-target='#authModal']")?.classList.add("d-none");
            if(userArea) userArea.classList.remove("d-none");
            if(userName && session.user.user_metadata) {
                userName.innerHTML = session.user.user_metadata.name || session.user.email;
            }
        } else {
            document.querySelector("[data-bs-target='#authModal']")?.classList.remove("d-none");
            if(userArea) userArea.classList.add("d-none");
        }
    }

    loadUser();

    supabase.auth.onAuthStateChange(() => {
        loadUser();
    });

    const adminTableBody = document.getElementById("appointmentsTableBody");
    const refreshBtn = document.getElementById("refreshBtn");

    async function fetchAppointments() {
        if (!adminTableBody) return;

        adminTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-4 text-muted">
                    <div class="spinner-border spinner-border-sm text-primary me-2" role="status"></div>
                    Fetching latest data from Supabase...
                </td>
            </tr>
        `;

        try {
            const { data, error } = await supabase
                .from('appointments')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;

            if (!data || data.length === 0) {
                adminTableBody.innerHTML = `
                    <tr>
                        <td colspan="6" class="text-center py-4 text-muted">No appointments booked yet.</td>
                    </tr>
                `;
                return;
            }

            adminTableBody.innerHTML = data.map(item => {
                const dateObj = new Date(item.created_at);
                const formattedDate = dateObj.toLocaleDateString() + ' ' + dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                return `
                    <tr>
                        <td class="ps-4 fw-bold">#${item.id}</td>
                        <td class="fw-semibold">${item.full_name || 'N/A'}</td>
                        <td><a href="mailto:${item.email}" class="text-decoration-none">${item.email || 'N/A'}</a></td>
                        <td>${item.phone || 'N/A'}</td>
                        <td><span class="badge bg-light text-dark border">${formattedDate}</span></td>
                        <td class="text-end pe-4">
                            <button onclick="deleteAppointment(${item.id})" class="btn btn-outline-danger btn-sm rounded-3">
                                <i class="fa-solid fa-trash"></i> Delete
                            </button>
                        </td>
                    </tr>
                `;
            }).join('');

        } catch (err) {
            console.error('Error fetching admin data:', err);
            adminTableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center py-4 text-danger">
                        Failed to load data: ${err.message}
                    </td>
                </tr>
            `;
        }
    }

    window.deleteAppointment = async function(id) {
        if (!confirm('Are you sure you want to delete this appointment?')) return;

        try {
            const { error } = await supabase
                .from('appointments')
                .delete()
                .eq('id', id);

            if (error) throw error;

            alert('Appointment deleted successfully!');
            fetchAppointments();
        } catch (err) {
            alert('Delete failed: ' + err.message);
        }
    };

    if (adminTableBody) {
        fetchAppointments();
        if(refreshBtn) refreshBtn.addEventListener("click", fetchAppointments);
    }

});

document.addEventListener("DOMContentLoaded", () => {
    const adminForm = document.getElementById("adminLoginForm");
    const adminError = document.getElementById("adminErrorMsg");

    if (adminForm) {
        adminForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const email = document.getElementById("adminEmail").value.trim();
            const password = document.getElementById("adminPassword").value.trim();

            if (email === "kimaqsa763@gmail.com" && password === "gul786rana") {
                localStorage.setItem("isAdminLoggedIn", "true");
                window.location.href = "admin.html"; 
            } else {
                adminError.classList.remove("d-none"); 
            }
        });
    }
});

document.addEventListener("DOMContentLoaded", () => {
  const circle = document.querySelector(".progress-ring__circle");
  const percentValText = document.getElementById("percent-val");
  const bottomPercentText = document.getElementById("bottom-percent");
  const bottomBarFill = document.querySelector(".bottom-bar-fill");
  const preloader = document.getElementById("preloader");

  const radius = circle.r.baseVal.value;
  const circumference = 2 * Math.PI * radius;

  circle.style.strokeDasharray = `${circumference} ${circumference}`;
  circle.style.strokeDashoffset = circumference;

  function setProgress(percent) {
   
    const offset = circumference - (percent / 100) * circumference;
    circle.style.strokeDashoffset = offset;
    percentValText.textContent = percent;

    bottomBarFill.style.width = `${percent}%`;
    bottomPercentText.textContent = percent;
  }

  let currentPercent = 0;
  const speed = 20;

  const timer = setInterval(() => {
    currentPercent++;
    setProgress(currentPercent);

    if (currentPercent >= 100) {
      clearInterval(timer);

      
      setTimeout(() => {
        preloader.classList.add("preloader-hidden");
      }, 350);
    }
  }, speed);
});

document.addEventListener("DOMContentLoaded", () => {
    const goRegister = document.getElementById("goRegister");
    const goLogin = document.getElementById("goLogin");

    if (goRegister) {
        goRegister.addEventListener("click", (e) => {
            e.preventDefault();
           
            const regPane = document.getElementById("register-pane");
            const loginPane = document.getElementById("login-pane");
            
            if (regPane && loginPane) {
                loginPane.classList.remove("show", "active");
                regPane.classList.add("show", "active");
            }

            const regNavBtn = document.querySelector('[data-bs-target="#register-pane"]') || 
                              document.querySelector('[href="#register-pane"]');
            if (regNavBtn && typeof bootstrap !== 'undefined') {
                bootstrap.Tab.getOrCreateInstance(regNavBtn).show();
            }
        });
    }

    if (goLogin) {
        goLogin.addEventListener("click", (e) => {
            e.preventDefault();
            const regPane = document.getElementById("register-pane");
            const loginPane = document.getElementById("login-pane");

            if (regPane && loginPane) {
                regPane.classList.remove("show", "active");
                loginPane.classList.add("show", "active");
            }

            const loginNavBtn = document.querySelector('[data-bs-target="#login-pane"]') || 
                             document.querySelector('[href="#login-pane"]');
            if (loginNavBtn && typeof bootstrap !== 'undefined') {
                bootstrap.Tab.getOrCreateInstance(loginNavBtn).show();
            }
        });
    }
});