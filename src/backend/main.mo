// HomeworkAI backend
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Stripe "stripe/stripe";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Array "mo:core/Array";
import Time "mo:core/Time";
import OutCall "http-outcalls/outcall";

actor {
  include MixinStorage();

  // Types
  public type Subject = {
    #math;
    #science;
    #english;
    #history;
  };

  public type Question = {
    id : Nat;
    user : Principal;
    subject : Subject;
    image : Storage.ExternalBlob;
    description : ?Text;
    answer : AIAnswer;
    saved : Bool;
    timestamp : Time.Time;
  };

  public type AIAnswer = {
    steps : [Text];
    finalAnswer : Text;
    explanation : Text;
  };

  public type UserProfile = {
    isPremium : Bool;
    questionCount : Nat;
    stripeCustomerId : ?Text;
    lastReset : Time.Time;
  };

  public type PremiumSubscription = {
    isPremium : Bool;
    subscriptionType : {
      #monthly;
      #yearly;
    };
    startDate : Time.Time;
    endDate : Time.Time;
  };

  public type EssayFeedback = {
    strengths : [Text];
    improvements : [Text];
    overallScore : Float;
    comments : Text;
  };

  // State
  let accessControlState = AccessControl.initState();
  let questions = Map.empty<Nat, Question>();
  var nextQuestionId = 0;

  let userProfiles = Map.empty<Principal, UserProfile>();

  // Stripe integration
  var stripeConfig : ?Stripe.StripeConfiguration = null;

  // Helper functions
  func getUserProfileInternal(caller : Principal) : UserProfile {
    switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("User not found") };
      case (?profile) { profile };
    };
  };

  func updateUserProfile(caller : Principal, profile : UserProfile) {
    userProfiles.add(caller, profile);
  };

  func getQuestionInternal(id : Nat) : Question {
    switch (questions.get(id)) {
      case (null) { Runtime.trap("Question not found") };
      case (?q) { q };
    };
  };

  func getStripeConfigurationInternal() : Stripe.StripeConfiguration {
    switch (stripeConfig) {
      case (null) { Runtime.trap("Stripe needs to be first configured") };
      case (?config) { config };
    };
  };

  // Comparison function for sorting questions by timestamp
  module Question {
    public func compare(a : Question, b : Question) : Order.Order {
      // Newest first
      if (a.timestamp < b.timestamp) { return #greater };
      if (a.timestamp > b.timestamp) { return #less };
      #equal;
    };
  };

  // Public functions
  include MixinAuthorization(accessControlState);

  // Stripe Integration Functions
  public query ({ caller }) func isStripeConfigured() : async Bool {
    stripeConfig != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    stripeConfig := ?config;
  };

  public query ({ caller }) func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    await Stripe.getSessionStatus(getStripeConfigurationInternal(), sessionId, transform);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    await Stripe.createCheckoutSession(getStripeConfigurationInternal(), caller, items, successUrl, cancelUrl, transform);
  };

  // Required profile management functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Question Management Functions
  public query func getQuestionsCount() : async Nat {
    questions.size();
  };

  public query ({ caller }) func getQuestion(id : Nat) : async Question {
    let question = getQuestionInternal(id);
    // Users can only view their own questions, admins can view all
    if (question.user != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own questions");
    };
    question;
  };

  public query ({ caller }) func getQuestionsBySubject(subject : Subject) : async [Question] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view questions");
    };
    // Users can only see their own questions, admins can see all
    if (AccessControl.isAdmin(accessControlState, caller)) {
      questions.values().toArray().filter(func(q) { q.subject == subject });
    } else {
      questions.values().toArray().filter(func(q) { q.subject == subject and q.user == caller });
    };
  };

  public shared ({ caller }) func submitQuestion(subject : Subject, image : Storage.ExternalBlob, description : ?Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit questions");
    };

    let qid = nextQuestionId;
    nextQuestionId += 1;

    // Simulate AI answer
    let aiAnswer : AIAnswer = {
      steps = ["Step 1", "Step 2", "Step 3"];
      finalAnswer = "The answer is 42";
      explanation = "This is the explanation";
    };

    let question : Question = {
      id = qid;
      user = caller;
      subject;
      image;
      description;
      answer = aiAnswer;
      saved = false;
      timestamp = Time.now();
    };

    questions.add(qid, question);
    "Question submitted successfully";
  };

  public shared ({ caller }) func saveAnswer(questionId : Nat) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save answers");
    };

    let question = getQuestionInternal(questionId);
    if (question.user != caller) {
      Runtime.trap("Unauthorized: Can only save your own answers");
    };
    let updatedQuestion = { question with saved = true };
    questions.add(questionId, updatedQuestion);
    "Question saved successfully";
  };

  public shared ({ caller }) func deleteSavedAnswer(questionId : Nat) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete saved answers");
    };

    switch (questions.get(questionId)) {
      case (null) { Runtime.trap("Question not found") };
      case (?ques) {
        if (ques.user != caller) {
          Runtime.trap("Unauthorized: Can only delete your own saved answers");
        };
        if (ques.saved) {
          questions.remove(questionId);
          "Saved question deleted successfully";
        } else {
          Runtime.trap("Failed to delete question: Question is not marked as saved");
        };
      };
    };
  };

  public query ({ caller }) func getSavedAnswers() : async [Question] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view saved answers");
    };

    questions.values().toArray().filter(
      func(q) { q.user == caller and q.saved }
    );
  };

  public shared ({ caller }) func upgradeToPremium(stripeCustomerId : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can upgrade to premium");
    };

    let profile = getUserProfileInternal(caller);
    let updatedProfile = { profile with isPremium = true };
    updateUserProfile(caller, updatedProfile);
    "Premium subscription successful!";
  };

  public shared ({ caller }) func getEssayFeedback(essayText : Text) : async EssayFeedback {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get essay feedback");
    };

    let profile = getUserProfileInternal(caller);
    if (not profile.isPremium) {
      Runtime.trap("Premium subscription required");
    };

    // Simulate AI essay feedback
    let feedback : EssayFeedback = {
      strengths = ["Thesis statement", "Grammar"];
      improvements = ["Conclusion", "Transition"];
      overallScore = 8.5;
      comments = "Great job! Keep practicing.";
    };

    feedback;
  };

  public shared ({ caller }) func createUserProfile(isPremium : Bool) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create profiles");
    };

    let profile : UserProfile = {
      isPremium;
      questionCount = 0;
      stripeCustomerId = null;
      lastReset = 0;
    };
    userProfiles.add(caller, profile);
    "User profile created successfully";
  };
};
