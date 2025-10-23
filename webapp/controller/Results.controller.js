sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
], function (Controller, JSONModel) {
    "use strict";

    return Controller.extend("NEW_QUALITY.controller.Results", {
        onInit: function () {
            var sServiceUrl = "/sap/opu/odata/sap/ZHS_RESULT_RECORDING_CDS/";
            var oResultModel = new sap.ui.model.odata.v2.ODataModel(sServiceUrl, {
                useBatch: false
            });
            this.getView().setModel(oResultModel, "resultModel");
            this.loadResultRecords();
        },

        loadResultRecords: function () {
            var oModel = this.getView().getModel("resultModel");
            
            oModel.read("/ZHS_RESULT_RECORDING", {
                success: function (oData) {
                    var oJSONModel = new JSONModel({ results: oData.results });
                    this.getView().setModel(oJSONModel);
                }.bind(this),
                error: function () {
                    console.log("Error loading result records");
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