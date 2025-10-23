sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast"
], function (Controller, MessageToast) {
    "use strict";

    return Controller.extend("NEW_QUALITY.controller.Dashboard", {
        onInit: function () {
            // Check if user is logged in
            var sUser = sessionStorage.getItem("qualityUser");
            if (!sUser) {
                var oRouter = this.getOwnerComponent().getRouter();
                oRouter.navTo("login");
                return;
            }
        },

        onSideNavButtonPress: function () {
            var oSideNavigation = this.byId("sideNavigation");
            var bExpanded = oSideNavigation.getExpanded();
            oSideNavigation.setExpanded(!bExpanded);
        },

        onNavigate: function (oEvent) {
            var sKey = oEvent.getParameter("item").getKey();
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo(sKey);
        },

        onInspectionTilePress: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("inspection");
        },

        onResultTilePress: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("results");
        },

        onUsageTilePress: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("usage");
        },

        onLogout: function () {
            sessionStorage.removeItem("qualityUser");
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("login");
            MessageToast.show("Logged out successfully");
        }
    });
});