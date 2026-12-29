/*
 * Profile page – GET /auth/me and PUT /auth/me (+ personal numbers for students).
 */
const ProfileController = {
    init: function () {
        ProfileController.load();

        $("#twofa-setup-button").off("click").on("click", ProfileController.setupTwoFactor);
        Validation.attach("#twofa-enable-form", Validation.RULES.twoFactorCode, ProfileController.enableTwoFactor);
        Validation.attach("#twofa-disable-form", Validation.RULES.twoFactorCode, ProfileController.disableTwoFactor);

        Validation.attach("#profile-form", Validation.RULES.profile, ProfileController.save);
    },

    load: function () {
        AuthService.me(function (user) {
            $("#profile-initials").text(Utils.initials(user));
            $("#profile-name").text(user.first_name + " " + user.last_name);
            $("#profile-email-text").text(user.email);
            $("#profile-role").text(user.role);
            $("#profile-joined").text("Member since " + Utils.formatDate(user.created_at.substring(0, 10)));
            $("#profile-faculty").text(user.faculty ? "Faculty: " + user.faculty : "");
            $("#profile-first-name").val(user.first_name);
            $("#profile-last-name").val(user.last_name);
            $("#profile-email").val(user.email);
            $("#profile-password, #profile-password-confirm").val("");
            ProfileController.renderTwoFactor(Number(user.two_factor_enabled) === 1);
        });

        if (!Auth.isAdmin()) {
            DashboardService.get(function (stats) {
                $("#profile-upcoming").text(stats.upcoming_registrations);
                $("#profile-reviews").text(stats.reviews);
            });
        }
    },

    save: function (data) {
        AuthService.updateProfile(data, function (user) {
            toastr.success("Profile saved.");
            // The name inside the token is old now; it is refreshed on the next login.
            $("#user-name").text(user.first_name + " " + user.last_name);
            ProfileController.load();
        });
    },

    /* ---------- Two-factor authentication ---------- */

    renderTwoFactor: function (enabled) {
        $("#twofa-status").text(enabled ? "on" : "off")
            .toggleClass("text-bg-success", enabled).toggleClass("text-bg-secondary", !enabled);
        $("#twofa-setup-button").toggleClass("d-none", enabled);
        $("#twofa-disable-form").toggleClass("d-none", !enabled);
        $("#twofa-setup").addClass("d-none");
    },

    setupTwoFactor: function () {
        AuthService.setupTwoFactor(function (data) {
            $("#twofa-secret").text(data.secret);
            $("#twofa-qr").empty();
            // qrcodejs draws the otpauth:// link as a QR code that authenticator apps can scan
            new QRCode(document.getElementById("twofa-qr"), { text: data.otpauth_uri, width: 160, height: 160 });
            $("#twofa-setup").removeClass("d-none");
            $("#twofa-setup-button").addClass("d-none");
        });
    },

    enableTwoFactor: function (data) {
        AuthService.enableTwoFactor(data.code, function () {
            toastr.success("Two-factor authentication is on. You will need a code at your next login.");
            ProfileController.renderTwoFactor(true);
        });
    },

    disableTwoFactor: function (data) {
        AuthService.disableTwoFactor(data.code, function () {
            toastr.success("Two-factor authentication is off.");
            ProfileController.renderTwoFactor(false);
        });
    }
};
