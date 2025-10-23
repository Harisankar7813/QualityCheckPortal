sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel"
], function (Controller, MessageToast, JSONModel) {
    "use strict";

    return Controller.extend("NEW_QUALITY.controller.InspectionLots", {
        onInit: function () {
            // Check authentication
            var sUser = sessionStorage.getItem("qualityUser");
            if (!sUser) {
                var oRouter = this.getOwnerComponent().getRouter();
                oRouter.navTo("login");
                return;
            }

            // Initialize inspection lots service
            var sServiceUrl = "/sap/opu/odata/sap/ZHS_INSPECTION_LOTS_CDS/";
            var oInspectionModel = new sap.ui.model.odata.v2.ODataModel(sServiceUrl, {
                useBatch: false
            });
            this.getView().setModel(oInspectionModel, "inspectionModel");
            
            this.loadInspectionLots();
        },

        loadInspectionLots: function () {
            var oModel = this.getView().getModel("inspectionModel");
            var oTable = this.byId("inspectionTable");
            
            oModel.read("/ZHS_INSPECTION_LOTS", {
                success: function (oData) {
                    // Process data to include usage decision status
                    var aLots = oData.results.map(function (oLot) {
                        return {
                            InspectionLot: oLot.InspectionLot || "N/A",
                            Material: oLot.Material || "N/A",
                            Quantity: oLot.Quantity || 0,
                            Status: oLot.Status || "Open",
                            UsageDecision: oLot.UsageDecision || "Pending"
                        };
                    });
                    
                    var oJSONModel = new JSONModel({ ZHS_INSPECTION_LOTS: aLots });
                    this.getView().setModel(oJSONModel, "inspectionModel");
                }.bind(this),
                error: function () {
                    MessageToast.show("Error loading inspection lots");
                }
            });
        },

        formatDecisionState: function (sDecision) {
            switch (sDecision) {
                case "Approved":
                case "A":
                    return "Success";
                case "Rejected":
                case "R":
                    return "Error";
                default:
                    return "Warning";
            }
        },

        onSelectionChange: function (oEvent) {
            var oSelectedItem = oEvent.getParameter("listItem");
            if (oSelectedItem) {
                var oContext = oSelectedItem.getBindingContext("inspectionModel");
                var sLotNumber = oContext.getProperty("InspectionLot");
                MessageToast.show("Selected Lot: " + sLotNumber);
            }
        },

        onRefresh: function () {
            this.loadInspectionLots();
            MessageToast.show("Data refreshed");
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

        onLogout: function () {
            sessionStorage.removeItem("qualityUser");
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("login");
            MessageToast.show("Logged out successfully");
        }
    });
});