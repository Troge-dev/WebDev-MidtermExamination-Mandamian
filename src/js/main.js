const API_URL = "http://127.0.0.1:8000";

// kuha sa authorization header nga naay jwt token
function authHeaders() {
	let token = localStorage.getItem("token");
	return {
		headers: {
			Authorization: "Bearer " + token
		}
	};
}

// limpyo sa text aron safe i-display sa html
function escapeHtml(text) {
	let div = document.createElement("div");
	div.textContent = text;
	return div.innerHTML;
}

// check kung naa sa pages folder ang current html
function getBasePrefix() {
	if (window.location.pathname.includes("/pages/")) {
		return "../";
	}
	return "";
}

// update sa navbar ug sidebar basi sa naka login nga user
function updateNavbar() {
	let navLinks = document.getElementById("nav-auth-links");
	let userId = localStorage.getItem("user_id");
	let username = localStorage.getItem("username");
	let fullName = localStorage.getItem("full_name");
	let prefix = getBasePrefix();

	if (navLinks && userId && username) {
		navLinks.innerHTML = `
			<li><a href="${prefix}pages/profile.html" class="nav-btn">@${escapeHtml(username)}</a></li>
			<li><button type="button" class="nav-btn nav-btn-primary" onclick="logoutUser()">Logout</button></li>
		`;
	}

	let sidebarName = document.getElementById("sidebar-name");
	let sidebarHandle = document.getElementById("sidebar-handle");
	if (sidebarName && fullName) {
		sidebarName.textContent = fullName;
	}
	if (sidebarHandle && username) {
		sidebarHandle.textContent = "@" + username;
	}
}

// pang logout sa user ug limpyo sa session
function logoutUser() {
	localStorage.removeItem("token");
	localStorage.removeItem("user_id");
	localStorage.removeItem("username");
	localStorage.removeItem("full_name");
	localStorage.removeItem("email");
	window.location.href = getBasePrefix() + "index.html";
}

// render sa list sa posts sa container
function renderPosts(posts, containerId) {
	let container = document.getElementById(containerId);
	if (!container) return;

	if (!posts || posts.length === 0) {
		container.innerHTML = '<div class="box"><p style="font-size: 14px; color: #8e8e8e;">No posts found yet.</p></div>';
		return;
	}

	let currentUserId = localStorage.getItem("user_id");
	let prefix = getBasePrefix();
	let html = "";

	for (let i = 0; i < posts.length; i++) {
		let post = posts[i];
		let avatarFile = post.username === "Butterbonia" ? "rene_pfp.jpg" : "pfp_kuno.jpg";
		let isOwner = currentUserId && String(post.user_id) === String(currentUserId);
		let ownerControls = isOwner
			? `<div style="display: flex; gap: 6px;">
				<button type="button" class="like-btn" onclick="editPost(${post.id})">Edit</button>
				<button type="button" class="like-btn" style="color: #ed4956;" onclick="deletePost(${post.id})">Delete</button>
			</div>`
			: "";
		let shieldLabel = post.anti_ai_shield ? "Anti-AI Protected" : "Standard Post";

		html += `
			<div class="box post-box">
				<div class="box-header">
					<div class="avatar-small">
						<img src="${prefix}assets/img/${avatarFile}" alt="${escapeHtml(post.full_name)}">
					</div>
					<div style="flex: 1;">
						<strong>${escapeHtml(post.full_name)}</strong>
						<small style="color: #8e8e8e;">@${escapeHtml(post.username)}</small>
					</div>
					<span class="badge">#${escapeHtml(post.category)}</span>
				</div>
				<p id="post-text-${post.id}" style="font-size: 14px; margin-bottom: 6px;">${escapeHtml(post.content)}</p>
				<div class="post-actions">
					<div style="display: flex; align-items: center; gap: 10px;">
						<button type="button" class="like-btn" onclick="likePost(${post.id}, this)">Like (${post.likes})</button>
						<span style="font-size: 12px; color: #8e8e8e;">${shieldLabel}</span>
					</div>
					${ownerControls}
				</div>
			</div>
		`;
	}

	container.innerHTML = html;
}

// kuha ug display sa feed posts gikan sa backend
async function loadPosts(category = "All") {
	let feed = document.getElementById("feed-container");
	if (!feed) return;

	let url = category === "All"
		? `${API_URL}/posts/`
		: `${API_URL}/posts/category/${encodeURIComponent(category)}`;

	try {
		const response = await axios.get(url);
		renderPosts(response.data, "feed-container");
	} catch (error) {
		console.error("Error loading posts:", error);
	}
}

// filter sa feed gamit ang category tabs
function filterCategory(btn, category) {
	let tabs = document.querySelectorAll(".tabs-container .tab");
	for (let i = 0; i < tabs.length; i++) {
		tabs[i].classList.remove("active");
	}
	btn.classList.add("active");
	loadPosts(category);
}

// mag create og post gamit jwt
async function createPost() {
	let token = localStorage.getItem("token");
	if (!token) {
		alert("Please login first before posting!");
		window.location.href = getBasePrefix() + "index.html";
		return;
	}

	let postInput = document.getElementById("post-input");
	let categoryInput = document.getElementById("post-category");
	let shieldInput = document.getElementById("scrape-shield-check");
	let text = postInput.value.trim();

	if (text === "") {
		alert("Please write something before posting!");
		return;
	}

	try {
		const response = await axios.post(
			`${API_URL}/posts/`,
			{
				content: text,
				category: categoryInput ? categoryInput.value : "General",
				anti_ai_shield: shieldInput ? shieldInput.checked : true
			},
			authHeaders()
		);

		if (response.data.error) {
			alert(response.data.error);
		} else {
			postInput.value = "";
			loadPosts();
		}
	} catch (error) {
		console.error("Error creating post:", error);
		alert("Could not connect to backend server.");
	}
}

// mag like sa post gamit jwt
async function likePost(postId, button) {
	let token = localStorage.getItem("token");
	if (!token) {
		alert("Please login first to like posts.");
		return;
	}

	try {
		const response = await axios.put(`${API_URL}/posts/${postId}/like`, {}, authHeaders());
		if (response.data.error) {
			alert(response.data.error);
		} else {
			button.innerText = `Liked (${response.data.likes})`;
			button.style.backgroundColor = "#262626";
			button.style.color = "#ffffff";
		}
	} catch (error) {
		console.error("Error liking post:", error);
	}
}

// mag edit sa own post with jwt authorization
async function editPost(postId) {
	let textEl = document.getElementById("post-text-" + postId);
	let currentText = textEl ? textEl.textContent : "";
	let newText = prompt("Edit your post:", currentText);

	if (newText === null || newText.trim() === "") {
		return;
	}

	try {
		const response = await axios.put(
			`${API_URL}/posts/${postId}`,
			{ content: newText.trim() },
			authHeaders()
		);

		if (response.data.error) {
			alert(response.data.error);
		} else {
			loadPosts();
			loadProfile();
		}
	} catch (error) {
		console.error("Error updating post:", error);
	}
}

// mag delete sa own post with jwt authorization
async function deletePost(postId) {
	let ask = confirm("Are you sure you want to delete this post?");
	if (!ask) return;

	try {
		const response = await axios.delete(`${API_URL}/posts/${postId}`, authHeaders());
		if (response.data.error) {
			alert(response.data.error);
		} else {
			loadPosts();
			loadProfile();
		}
	} catch (error) {
		console.error("Error deleting post:", error);
	}
}

// login para authentication ug kuha og jwt
async function handleLogin(event) {
	event.preventDefault();
	let identifier = document.getElementById("login-email").value.trim();
	let password = document.getElementById("login-password").value;
	let alertBox = document.getElementById("login-alert");

	if (identifier === "" || password === "") {
		alert("Please enter both email/username and password.");
		return;
	}

	try {
		const response = await axios.post(`${API_URL}/auth/login`, {
			identifier: identifier,
			password: password
		});

		if (response.data.error) {
			if (alertBox) {
				alertBox.className = "form-alert error";
				alertBox.innerText = response.data.error;
			}
			alert(response.data.error);
		} else {
			localStorage.setItem("token", response.data.token);
			localStorage.setItem("user_id", response.data.user_id);
			localStorage.setItem("username", response.data.username);
			localStorage.setItem("full_name", response.data.full_name);
			localStorage.setItem("email", response.data.email);

			if (alertBox) {
				alertBox.className = "form-alert success";
				alertBox.innerText = "Login successful! Redirecting to feed...";
			}
			alert("Login successful! Welcome to InstaFace, " + response.data.full_name + ".");
			window.location.href = getBasePrefix() + "pages/feed.html";
		}
	} catch (error) {
		console.error("Login error:", error);
		alert("Could not connect to server or too many login attempts.");
	}
}

// fill sa demo credentials para dali ma-test
function fillDemo() {
	let emailField = document.getElementById("login-email");
	let passwordField = document.getElementById("login-password");
	let alertBox = document.getElementById("login-alert");

	emailField.value = "mandamian.rogelio@ustp.edu.ph";
	passwordField.value = "password123";

	if (alertBox) {
		alertBox.className = "form-alert";
		alertBox.innerText = "";
	}
}

// alias para sa demo button sa login page
function fillDemoUser() {
	fillDemo();
}

// signup para authentication ug save sa database
async function handleSignup(event) {
	event.preventDefault();
	let firstName = document.getElementById("first-name").value.trim();
	let lastName = document.getElementById("last-name").value.trim();
	let username = document.getElementById("signup-username").value.trim();
	let email = document.getElementById("signup-email").value.trim();
	let birthdate = document.getElementById("signup-birthdate").value;
	let genderEl = document.querySelector('input[name="gender"]:checked');
	let privacyTier = document.getElementById("signup-privacy-tier").value;
	let password = document.getElementById("signup-password").value;
	let confirmPass = document.getElementById("confirm-password").value;
	let terms = document.getElementById("terms-checkbox").checked;
	let alertBox = document.getElementById("signup-alert");

	if (firstName === "" || lastName === "" || username === "" || email === "" || password === "") {
		alert("Please fill in all required fields.");
		return;
	}
	if (password.length < 8) {
		alert("Password must be at least 8 characters.");
		return;
	}
	if (password !== confirmPass) {
		alert("Passwords do not match!");
		return;
	}
	if (!terms) {
		alert("Please accept the terms and privacy policy.");
		return;
	}

	try {
		const response = await axios.post(`${API_URL}/auth/signup`, {
			first_name: firstName,
			last_name: lastName,
			username: username,
			email: email,
			birthdate: birthdate,
			gender: genderEl ? genderEl.value : "male",
			privacy_tier: privacyTier,
			password: password
		});

		if (response.data.error) {
			if (alertBox) {
				alertBox.className = "form-alert error";
				alertBox.innerText = response.data.error;
			}
			alert(response.data.error);
		} else {
			alert("Account created successfully! Welcome, " + firstName + ". Please log in.");
			window.location.href = getBasePrefix() + "index.html";
		}
	} catch (error) {
		console.error("Signup error:", error);
		alert("Could not connect to server.");
	}
}

// kuha sa profile info ug own posts gamit jwt
async function loadProfile() {
	let container = document.getElementById("profile-posts-container");
	if (!container) return;

	let token = localStorage.getItem("token");
	if (!token) {
		container.innerHTML = '<div class="box"><p style="font-size: 14px;">Please <a href="../index.html" style="text-decoration: underline;">log in</a> to view your profile and posts.</p></div>';
		return;
	}

	try {
		const meResponse = await axios.get(`${API_URL}/auth/me`, authHeaders());
		if (meResponse.data.error) {
			container.innerHTML = `<div class="box"><p style="font-size: 14px;">${escapeHtml(meResponse.data.error)}</p></div>`;
			return;
		}

		let user = meResponse.data;
		document.getElementById("profile-name").textContent = user.full_name;
		document.getElementById("profile-handle").textContent = "@" + user.username;
		document.getElementById("profile-post-count").textContent = user.post_count;
		document.getElementById("detail-fullname").textContent = user.full_name;
		document.getElementById("detail-email").textContent = user.email;
		document.getElementById("detail-username").textContent = user.username;
		document.getElementById("detail-privacy").textContent = user.privacy_tier;

		const postsResponse = await axios.get(`${API_URL}/posts/user/${user.id}`);
		renderPosts(postsResponse.data, "profile-posts-container");
	} catch (error) {
		console.error("Error loading profile:", error);
	}
}

// kuha sa saved privacy settings gamit jwt
async function loadSettings() {
	let antiAi = document.getElementById("check-anti-ai");
	if (!antiAi) return;

	let token = localStorage.getItem("token");
	if (!token) return;

	try {
		const response = await axios.get(`${API_URL}/settings/`, authHeaders());
		if (!response.data.error) {
			antiAi.checked = response.data.anti_ai;
			document.getElementById("check-ephemeral").checked = response.data.ephemeral;
			document.getElementById("check-strip-exif").checked = response.data.strip_exif;
			document.getElementById("check-zero-telemetry").checked = response.data.zero_telemetry;
		}
	} catch (error) {
		console.error("Error loading settings:", error);
	}
}

// save sa privacy settings sa backend gamit jwt
async function saveSettings() {
	let token = localStorage.getItem("token");
	if (!token) {
		alert("Please login first to save privacy settings.");
		window.location.href = getBasePrefix() + "index.html";
		return;
	}

	try {
		const response = await axios.put(
			`${API_URL}/settings/`,
			{
				anti_ai: document.getElementById("check-anti-ai").checked,
				ephemeral: document.getElementById("check-ephemeral").checked,
				strip_exif: document.getElementById("check-strip-exif").checked,
				zero_telemetry: document.getElementById("check-zero-telemetry").checked
			},
			authHeaders()
		);

		if (response.data.error) {
			alert(response.data.error);
		} else {
			alert("Privacy settings saved to database!");
		}
	} catch (error) {
		console.error("Error saving settings:", error);
		alert("Could not connect to server.");
	}
}

// limpyo sa local session storage
function clearCache() {
	let ask = confirm("Are you sure you want to clear your local session data?");
	if (ask) {
		localStorage.clear();
		alert("Local session cleared.");
		window.location.reload();
	}
}

// initial load sa page
document.addEventListener("DOMContentLoaded", function () {
	updateNavbar();
	loadPosts();
	loadProfile();
	loadSettings();
});
