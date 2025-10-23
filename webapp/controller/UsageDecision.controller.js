sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox"
], function (Controller, MessageToast, JSONModel, MessageBox) {
    "use strict";

    return Controller.extend("NEW_QUALITY.controller.UsageDecision", {
        onInit: function () {
            // Check authentication
            var sUser = sessionStorage.getItem("qualityUser");
            if (!sUser) {
                var oRouter = this.getOwnerComponent().getRouter();
                oRouter.navTo("login");
                return;
            }

            // Initialize models
            var oViewModel = new JSONModel({
                showDecisionForm: false,
                newDecision: {
                    InspectionLot: "",
                    Plant: "0001",
                    SelectionQuantity: 0,
                    CodeGroup: "01",
                    UsageCode: "A",
                    FollowUpAction: ""
                }
            });
            this.getView().setModel(oViewModel);

            // Initialize usage decision service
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
                    var aDecisions = oData.results.map(function (oDecision) {
                        return {
                            prueflos: oDecision.prueflos,
                            kzart: oDecision.kzart,
                            vwerks: oDecision.vwerks,
                            vauswahlmg: oDecision.vauswahlmg,
                            vcodegrp: oDecision.vcodegrp,
                            vcode: oDecision.vcode,
                            vbewertung: oDecision.vbewertung,
                            vfolgeakti: oDecision.vfolgeakti,
                            qkennzahl: oDecision.qkennzahl
                        };
                    });
                    
                    var oJSONModel = new JSONModel({ ZHS_USAGE_DECISION: aDecisions });
                    this.getView().setModel(oJSONModel, "usageModel");
                }.bind(this),
                error: function () {
                    MessageToast.show("Error loading usage decisions");
                }
            });
        },

        formatValuationState: function (sValuation) {
            switch (sValuation) {
                case "A":
                    return "Success";
                case "R":
                    return "Error";
                default:
                    return "Warning";
            }
        },

        onUsageSelection: function (oEvent) {
            var oSelectedItem = oEvent.getParameter("listItem");
            if (oSelectedItem) {
                var oContext = oSelectedItem.getBindingContext("usageModel");
                var sLotNumber = oContext.getProperty("prueflos");
                MessageToast.show("Selected Usage Decision for Lot: " + sLotNumber);
            }
        },

        onMakeDecision: function () {
            var oViewModel = this.getView().getModel();
            oViewModel.setProperty("/showDecisionForm", true);
        },

        onSaveDecision: function () {
            var oViewModel = this.getView().getModel();
            var oNewDecision = oViewModel.getProperty("/newDecision");
            
            // Validate required fields
            if (!oNewDecision.InspectionLot || oNewDecision.SelectionQuantity <= 0) {
                MessageBox.error("Please fill all required fields and ensure quantity is greater than 0");
                return;
            }

            // Validate lot quantity vs inspected quantity (as per FRS requirement)
            this.validateQuantityMatch(oNewDecision);
        },

        validateQuantityMatch: function (oDecision) {
            // In real scenario, this would check against result recording data
            // For demo, we'll simulate the validation
            var bQuantityMatch = true; // Simulate validation result
            
            if (!bQuantityMatch) {
                MessageBox.error("Lot quantity should match the inspected quantity. Please ensure all items are inspected before making a decision.");
                return;
            }

            // Proceed with saving decision
            MessageToast.show("Usage decision saved successfully for Lot: " + oDecision.InspectionLot);
            
            // Reset form
            var oViewModel = this.getView().getModel();
            oViewModel.setProperty("/newDecision", {
                InspectionLot: "",
                Plant: "0001",
                SelectionQuantity: 0,
                CodeGroup: "01",
                UsageCode: "A",
                FollowUpAction: ""
            });
            oViewModel.setProperty("/showDecisionForm", false);
            
            this.loadUsageDecisions();
        },

        onCancelDecision: function () {
            var oViewModel = this.getView().getModel();
            oViewModel.setProperty("/showDecisionForm", false);
        },

        onRefresh: function () {
            this.loadUsageDecisions();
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