sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel"
], function (Controller, MessageToast, JSONModel) {
    "use strict";

    return Controller.extend("NEW_QUALITY.controller.Login", {
        onInit: function () {
            var oModel = new JSONModel({
                employeeId: "",
                password: ""
            });
            this.getView().setModel(oModel);

            // Set login service model
            var sServiceUrl = "/sap/opu/odata/sap/ZHS_LOGIN_QUALITY_CDS/";
            var oLoginModel = new sap.ui.model.odata.v2.ODataModel(sServiceUrl, {
                useBatch: false
            });
            this.getView().setModel(oLoginModel, "loginService");
        },

        onLogin: function () {
            var oModel = this.getView().getModel();
            var sEmployeeId = oModel.getProperty("/employeeId");
            var sPassword = oModel.getProperty("/password");
            var oMessageStrip = this.byId("loginMessage");

            if (!sEmployeeId || !sPassword) {
                oMessageStrip.setText("Please enter both Employee ID and Password");
                oMessageStrip.setType("Error");
                oMessageStrip.setVisible(true);
                return;
            }

            // Validate credentials against OData service
            var oLoginService = this.getView().getModel("loginService");
            var sPath = "/ZHS_LOGIN_QUALITY('" + sEmployeeId + "')";

            oLoginService.read(sPath, {
                success: function (oData) {
                    if (oData.password === sPassword) {
                        // Store user session
                        sessionStorage.setItem("qualityUser", sEmployeeId);
                        
                        // Navigate to dashboard
                        var oRouter = this.getOwnerComponent().getRouter();
                        oRouter.navTo("dashboard");
                        
                        MessageToast.show("Login successful!");
                    } else {
                        oMessageStrip.setText("Invalid credentials. Please try again.");
                        oMessageStrip.setType("Error");
                        oMessageStrip.setVisible(true);
                    }
                }.bind(this),
                error: function () {
                    oMessageStrip.setText("Invalid Employee ID or connection error.");
                    oMessageStrip.setType("Error");
                    oMessageStrip.setVisible(true);
                }
            });
        }
    });
});