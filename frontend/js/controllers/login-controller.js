/*
 * Login page. The form is only sent when the client-side rules pass (Validation.RULES.login).
 */
const LoginController = {
    init: function () {
        Validation.attach("#login-form", Validation.RULES.login, LoginController.login);
    },

    login: function (credentials) {
        Utils.block();
        AuthService.login(credentials, function (response) {
            Utils.unblock();
            if (response.two_factor_required) {      // password OK, but 2FA is on -> ask for the code
                $("#login-code-group").removeClass("d-none");
                $("#login-code").trigger("focus");
                toastr.info("Enter the 6-digit code from your authenticator app.");
                return;
            }
            Auth.saveToken(response.token);
            Validation.reset("#login-form");
            toastr.success("Welcome back, " + response.user.first_name + "!");
            $("#login-code-group").addClass("d-none");
            window.location.hash = "#dashboard";
        }, function (message) {
            Utils.unblock();
            toastr.error(message);                       // "Invalid email or password."
        });
    }
};
