document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // GET ELEMENTS
    // ==========================================

    const applicationForm = document.getElementById("applicationForm");
    const modalOverlay = document.getElementById("modalOverlay");

    const openModalBtn = document.getElementById("openModalBtn");
    const closeModalBtn = document.getElementById("closeModalBtn");
    const cancelBtn = document.getElementById("cancelBtn");

    const applicationTable = document.getElementById("applicationTable");

    const searchInput = document.getElementById("searchInput");
    const statusFilter = document.getElementById("statusFilter");

    const modalTitle = document.getElementById("modalTitle");

    const detailsOverlay = document.getElementById("detailsOverlay");
    const detailsClose = document.getElementById("detailsClose");

    const themeToggle = document.getElementById("themeToggle");

    // ==========================================
    // LOAD APPLICATIONS
    // ==========================================

    let applications =
        JSON.parse(localStorage.getItem("jobApplications")) || [];


    // ==========================================
    // SAVE APPLICATIONS
    // ==========================================

    function saveApplications() {

        localStorage.setItem(
            "jobApplications",
            JSON.stringify(applications)
        );

    }


    // ==========================================
    // OPEN ADD APPLICATION MODAL
    // ==========================================

    if (openModalBtn) {

        openModalBtn.addEventListener("click", function () {

            applicationForm.reset();

            document.getElementById("applicationId").value = "";

            modalTitle.textContent = "Add Application";

            modalOverlay.classList.add("show");

        });

    }


    // ==========================================
    // CLOSE MODAL
    // ==========================================

    function closeModal() {

        if (modalOverlay) {

            modalOverlay.classList.remove("show");

        }

    }


    if (closeModalBtn) {

        closeModalBtn.addEventListener(
            "click",
            closeModal
        );

    }


    if (cancelBtn) {

        cancelBtn.addEventListener(
            "click",
            closeModal
        );

    }


    if (modalOverlay) {

        modalOverlay.addEventListener(
            "click",
            function (event) {

                if (event.target === modalOverlay) {

                    closeModal();

                }

            }
        );

    }


    // ==========================================
    // ADD / EDIT APPLICATION
    // ==========================================

    if (applicationForm) {
    applicationForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const id = document.getElementById("applicationId").value;

        const company = document.getElementById("company").value.trim();
        const position = document.getElementById("position").value.trim();
        const location = document.getElementById("location").value.trim();
        const date = document.getElementById("date").value;
        const status = document.getElementById("status").value;
        const notes = document.getElementById("notes").value.trim();

        // Check required fields
        if (!company || !position || !date || !status) {
            alert("Please fill in all required fields.");
            return;
        }

        const application = {
            id: id ? Number(id) : Date.now(),
            company: company,
            position: position,
            location: location,
            date: date,
            status: status,
            notes: notes
        };

        // EDIT existing application
        if (id) {
            applications = applications.map(function (item) {
                return Number(item.id) === Number(id)
                    ? application
                    : item;
            });

        // ADD new application
        } else {
            applications.push(application);
        }

        // Save to browser storage
        localStorage.setItem(
            "jobApplications",
            JSON.stringify(applications)
        );

        // Refresh page data
        renderApplications();
        updateStatistics();
        renderKanban();

        if (typeof renderCharts === "function") {
            renderCharts();
        }

        // Close modal
        if (modalOverlay) {
            modalOverlay.classList.remove("show");
        }

        alert(
            id
                ? "Application updated successfully!"
                : "Application saved successfully!"
        );
    });
}


    // ==========================================
    // RENDER APPLICATIONS
    // ==========================================

    function renderApplications() {

        if (!applicationTable) return;


        const searchTerm =
            searchInput
                ? searchInput.value.toLowerCase().trim()
                : "";


        const selectedStatus =
            statusFilter
                ? statusFilter.value
                : "all";


        const filtered =
            applications.filter(function (application) {

                const company =
                    (application.company || "").toLowerCase();

                const position =
                    (application.position || "").toLowerCase();

                const location =
                    (application.location || "").toLowerCase();


                const matchesSearch =
                    company.includes(searchTerm) ||
                    position.includes(searchTerm) ||
                    location.includes(searchTerm);


                const matchesStatus =
                    selectedStatus === "all" ||
                    application.status === selectedStatus;


                return matchesSearch && matchesStatus;

            });


        applicationTable.innerHTML = "";


        if (filtered.length === 0) {

            applicationTable.innerHTML = `

                <tr>

                    <td colspan="6">

                        <div class="empty-state">

                            <div class="empty-state-icon">
                                📭
                            </div>

                            <p>
                                No applications found.
                            </p>

                        </div>

                    </td>

                </tr>

            `;

            return;

        }


        filtered.forEach(function (application) {

            const row =
                document.createElement("tr");


            const companyName =
                escapeHTML(application.company || "");


            row.innerHTML = `

                <td>

                    <div class="company">

                        <div class="company-logo">
                            ${companyName.charAt(0).toUpperCase()}
                        </div>

                        <strong>
                            ${companyName}
                        </strong>

                    </div>

                </td>


                <td>
                    ${escapeHTML(application.position || "")}
                </td>


                <td>
                    ${escapeHTML(application.location || "")}
                </td>


                <td>
                    ${formatDate(application.date)}
                </td>


                <td>

                    <span class="status ${getStatusClass(application.status)}">
                        ${escapeHTML(application.status || "")}
                    </span>

                </td>


                <td>

                    <div class="action-buttons">

                        <button
                            class="view-btn"
                            data-action="view"
                            data-id="${application.id}">
                            View
                        </button>

                        <button
                            class="edit-btn"
                            data-action="edit"
                            data-id="${application.id}">
                            Edit
                        </button>

                        <button
                            class="delete-btn"
                            data-action="delete"
                            data-id="${application.id}">
                            Delete
                        </button>

                    </div>

                </td>

            `;


            applicationTable.appendChild(row);

        });

    }


    // ==========================================
    // TABLE BUTTONS
    // ==========================================

    if (applicationTable) {

        applicationTable.addEventListener(
            "click",
            function (event) {

                const button =
                    event.target.closest("button");


                if (!button) return;


                const id =
                    Number(button.dataset.id);


                const action =
                    button.dataset.action;


                if (action === "view") {

                    viewApplication(id);

                }


                if (action === "edit") {

                    editApplication(id);

                }


                if (action === "delete") {

                    deleteApplication(id);

                }

            }
        );

    }


    // ==========================================
    // EDIT
    // ==========================================

    window.editApplication = function (id) {

        const application =
            applications.find(function (item) {

                return Number(item.id) === Number(id);

            });


        if (!application) return;


        document.getElementById("applicationId").value =
            application.id;

        document.getElementById("company").value =
            application.company;

        document.getElementById("position").value =
            application.position;

        document.getElementById("location").value =
            application.location;

        document.getElementById("date").value =
            application.date;

        document.getElementById("status").value =
            application.status;

        document.getElementById("notes").value =
            application.notes || "";


        modalTitle.textContent =
            "Edit Application";


        modalOverlay.classList.add("show");

    };


    // ==========================================
    // DELETE
    // ==========================================

    window.deleteApplication = function (id) {

        const application =
            applications.find(function (item) {

                return Number(item.id) === Number(id);

            });


        if (!application) return;


        const confirmDelete =
            confirm(
                `Delete application for ${application.company}?`
            );


        if (!confirmDelete) return;


        applications =
            applications.filter(function (item) {

                return Number(item.id) !== Number(id);

            });


        saveApplications();

        renderApplications();

        updateStatistics();

        renderKanban();

        renderCharts();

    };


    // ==========================================
    // VIEW APPLICATION
    // ==========================================

    window.viewApplication = function (id) {

        const application =
            applications.find(function (item) {

                return Number(item.id) === Number(id);

            });


        if (!application || !detailsOverlay) return;


        document.getElementById("detailsLogo").textContent =
            (application.company || "")
                .charAt(0)
                .toUpperCase();


        document.getElementById("detailsCompany").textContent =
            application.company || "";


        document.getElementById("detailsPosition").textContent =
            application.position || "";


        document.getElementById("detailsLocation").textContent =
            application.location || "-";


        document.getElementById("detailsDate").textContent =
            formatDate(application.date);


        document.getElementById("detailsStatus").textContent =
            application.status || "";


        document.getElementById("detailsNotes").textContent =
            application.notes || "No notes added.";


        detailsOverlay.classList.add("show");

    };


    // ==========================================
    // CLOSE DETAILS
    // ==========================================

    if (detailsClose) {

        detailsClose.addEventListener(
            "click",
            function () {

                detailsOverlay.classList.remove("show");

            }
        );

    }


    if (detailsOverlay) {

        detailsOverlay.addEventListener(
            "click",
            function (event) {

                if (event.target === detailsOverlay) {

                    detailsOverlay.classList.remove("show");

                }

            }
        );

    }


    // ==========================================
    // SEARCH
    // ==========================================

    if (searchInput) {

        searchInput.addEventListener(
            "input",
            function () {

                renderApplications();

            }
        );

    }


    // ==========================================
    // STATUS FILTER
    // ==========================================

    if (statusFilter) {

        statusFilter.addEventListener(
            "change",
            function () {

                renderApplications();

            }
        );

    }


    // ==========================================
    // STATISTICS
    // ==========================================

    function updateStatistics() {

        const total =
            applications.length;


        const applied =
            applications.filter(
                app => app.status === "Applied"
            ).length;


        const interview =
            applications.filter(
                app => app.status === "Interview"
            ).length;


        const selected =
            applications.filter(
                app => app.status === "Selected"
            ).length;


        const totalElement =
            document.getElementById("totalApplications");


        const appliedElement =
            document.getElementById("appliedApplications");


        const interviewElement =
            document.getElementById("interviewApplications");


        const selectedElement =
            document.getElementById("selectedApplications");


        if (totalElement)
            totalElement.textContent = total;


        if (appliedElement)
            appliedElement.textContent = applied;


        if (interviewElement)
            interviewElement.textContent = interview;


        if (selectedElement)
            selectedElement.textContent = selected;

    }


    // ==========================================
    // DARK / LIGHT MODE
    // ==========================================

    const savedTheme =
        localStorage.getItem("jobTrackTheme");


    if (savedTheme === "dark") {

        document.body.classList.add("dark-mode");

    }


    if (themeToggle) {

        themeToggle.textContent =
            document.body.classList.contains("dark-mode")
                ? "☀️"
                : "🌙";


        themeToggle.addEventListener(
            "click",
            function () {

                document.body.classList.toggle("dark-mode");


                const darkMode =
                    document.body.classList.contains(
                        "dark-mode"
                    );


                themeToggle.textContent =
                    darkMode ? "☀️" : "🌙";


                localStorage.setItem(
                    "jobTrackTheme",
                    darkMode ? "dark" : "light"
                );

            }
        );

    }


    // ==========================================
    // KANBAN
    // ==========================================

    function renderKanban() {

        const columns = {

            Applied:
                document.getElementById(
                    "kanbanApplied"
                ),

            Interview:
                document.getElementById(
                    "kanbanInterview"
                ),

            Selected:
                document.getElementById(
                    "kanbanSelected"
                ),

            Rejected:
                document.getElementById(
                    "kanbanRejected"
                )

        };


        Object.values(columns).forEach(
            function (column) {

                if (column) {

                    column.innerHTML = "";

                }

            }
        );


        applications.forEach(
            function (application) {

                const column =
                    columns[application.status];


                if (!column) return;


                const card =
                    document.createElement("div");


                card.className =
                    "kanban-card";


                card.innerHTML = `

                    <div class="kanban-card-top">

                        <div class="kanban-company-logo">

                            ${escapeHTML(
                                (application.company || "")
                                    .charAt(0)
                                    .toUpperCase()
                            )}

                        </div>

                        <button
                            class="kanban-view"
                            onclick="viewApplication(${application.id})">
                            View
                        </button>

                    </div>


                    <h4>
                        ${escapeHTML(application.company || "")}
                    </h4>


                    <p>
                        ${escapeHTML(application.position || "")}
                    </p>


                    <small>
                        📍 ${escapeHTML(application.location || "")}
                    </small>


                    <div class="kanban-date">
                        ${formatDate(application.date)}
                    </div>

                `;


                column.appendChild(card);

            }
        );


        updateKanbanCount(
            "kanbanAppliedCount",
            "Applied"
        );


        updateKanbanCount(
            "kanbanInterviewCount",
            "Interview"
        );


        updateKanbanCount(
            "kanbanSelectedCount",
            "Selected"
        );


        updateKanbanCount(
            "kanbanRejectedCount",
            "Rejected"
        );

    }


    function updateKanbanCount(
        elementId,
        status
    ) {

        const element =
            document.getElementById(elementId);


        if (!element) return;


        element.textContent =
            applications.filter(
                app => app.status === status
            ).length;

    }


    // ==========================================
    // CHARTS
    // ==========================================

    let statusChart = null;
    let monthlyChart = null;


    function renderCharts() {

        if (typeof Chart === "undefined") {

            console.log(
                "Chart.js is not loaded."
            );

            return;

        }


        const statusCanvas =
            document.getElementById("statusChart");


        const monthlyCanvas =
            document.getElementById("monthlyChart");


        if (!statusCanvas || !monthlyCanvas) {

            return;

        }


        if (statusChart) {

            statusChart.destroy();

        }


        if (monthlyChart) {

            monthlyChart.destroy();

        }


        const applied =
            applications.filter(
                app => app.status === "Applied"
            ).length;


        const interview =
            applications.filter(
                app => app.status === "Interview"
            ).length;


        const selected =
            applications.filter(
                app => app.status === "Selected"
            ).length;


        const rejected =
            applications.filter(
                app => app.status === "Rejected"
            ).length;


        statusChart =
            new Chart(
                statusCanvas,
                {

                    type: "doughnut",

                    data: {

                        labels: [
                            "Applied",
                            "Interview",
                            "Selected",
                            "Rejected"
                        ],

                        datasets: [
                            {
                                data: [
                                    applied,
                                    interview,
                                    selected,
                                    rejected
                                ]
                            }
                        ]

                    },

                    options: {

                        responsive: true,

                        maintainAspectRatio: false

                    }

                }
            );


        const monthlyData = {};


        applications.forEach(
            function (application) {

                if (!application.date) return;


                const date =
                    new Date(
                        application.date +
                        "T00:00:00"
                    );


                const month =
                    date.toLocaleDateString(
                        "en-IN",
                        {
                            month: "short",
                            year: "numeric"
                        }
                    );


                monthlyData[month] =
                    (monthlyData[month] || 0) + 1;

            }
        );


        const months =
            Object.keys(monthlyData);


        const counts =
            Object.values(monthlyData);


        monthlyChart =
            new Chart(
                monthlyCanvas,
                {

                    type: "bar",

                    data: {

                        labels: months,

                        datasets: [
                            {
                                label:
                                    "Applications",

                                data:
                                    counts
                            }
                        ]

                    },

                    options: {

                        responsive: true,

                        maintainAspectRatio: false,

                        scales: {

                            y: {

                                beginAtZero: true,

                                ticks: {

                                    precision: 0

                                }

                            }

                        }

                    }

                }
            );

    }


    // ==========================================
    // SIDEBAR NAVIGATION
    // ==========================================

    const navLinks =
        document.querySelectorAll(
            ".nav-link"
        );


    navLinks.forEach(
        function (link) {

            link.addEventListener(
                "click",
                function (event) {

                    event.preventDefault();


                    navLinks.forEach(
                        function (item) {

                            item.classList.remove(
                                "active"
                            );

                        }
                    );


                    link.classList.add(
                        "active"
                    );


                    const text =
                        link
                            .querySelector(
                                "span:last-child"
                            )
                            .textContent
                            .trim();


                    if (text === "Dashboard") {

                        document
                            .querySelector(
                                ".dashboard"
                            )
                            ?.scrollIntoView({
                                behavior: "smooth"
                            });

                    }


                    if (text === "Applications") {

                        document
                            .querySelector(
                                ".applications-section"
                            )
                            ?.scrollIntoView({
                                behavior: "smooth"
                            });

                    }


                    if (text === "Analytics") {

                        document
                            .querySelector(
                                ".analytics-section"
                            )
                            ?.scrollIntoView({
                                behavior: "smooth"
                            });

                    }


                    if (text === "Settings") {

                        alert(
                            "Settings will be available in the next version."
                        );

                    }

                }
            );

        }
    );


    // ==========================================
    // NOTIFICATION BUTTON
    // ==========================================

    const notificationBtn =
        document.querySelector(
            ".notification-btn"
        );


    if (notificationBtn) {

        notificationBtn.addEventListener(
            "click",
            function () {

                alert(
                    "No new notifications."
                );

            }
        );

    }


    // ==========================================
    // STATUS CLASS
    // ==========================================

    function getStatusClass(status) {

        switch ((status || "").toLowerCase()) {
            case "applied":
                return "applied";
            case "interview":
                return "interview";
            case "selected":
                return "selected";
            case "rejected":
                return "rejected";
            default:
                return "applied";
        }

    }


    // ==========================================
    // ESCAPE HTML
    // ==========================================

    function escapeHTML(value) {

        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");

    }


    // ==========================================
    // DATE FORMAT
    // ==========================================

    function formatDate(dateValue) {

        if (!dateValue) {

            return "-";

        }


        const date =
            new Date(
                dateValue + "T00:00:00"
            );


        return date.toLocaleDateString(
            "en-IN",
            {

                day: "2-digit",

                month: "short",

                year: "numeric"

            }
        );

    }


    // ==========================================
    // INITIALIZE
    // ==========================================

    renderApplications();

    updateStatistics();

    renderKanban();

    renderCharts();

});