sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
], function (Controller, JSONModel) {
    "use strict";

    return Controller.extend("NEW_QUALITY.controller.Usage", {
        onInit: function () {
            var sServiceUrl = "/sap/opu/odata/sap/ZHS_USAGE_DECISION_CDS/";
            var oUsageModel = new sap.ui.model.odata.v2.ODataModel(sServiceUrl, {
                useBatch: false
            });
            this.getView().setModel(oUsageModel, "usageModel");
            this.loadUsageDecisions();
        },

        loadUsageDecisions: function () {
            var oModel = this.getView().getModel("usageModel");
            
            oModel.read("/ZHS_USAGE_DECISION", {
                success: function (oData) {
                    var oJSONModel = new JSONModel({ decisions: oData.results });
                    this.getView().setModel(oJSONModel);
                }.bind(this),
                error: function () {
                    console.log("Error loading usage decisions");
                }
            });
        },

        formatValuation: function (sValuation) {
            return sValuation === "A" ? "Success" : "Error";
        },

        onBackToDashboard: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("dashboard");
        }
    });
});