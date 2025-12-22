const { admin, db } = require("../config/firebase");

// POST /api/auth/signup
const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ error: "Name, email, and password are required." });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: "Password must be at least 6 characters." });
        }

        // Create user in Firebase Auth
        const userRecord = await admin.auth().createUser({
            email,
            password,
            displayName: name,
        });

        // Store user profile in Firestore
        await db.collection("users").doc(userRecord.uid).set({
            name,
            email,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });

        // Generate custom token for auto-login after signup
        const customToken = await admin.auth().createCustomToken(userRecord.uid);

        res.status(201).json({
            message: "User created successfully",
            uid: userRecord.uid,
            customToken,
        });
    } catch (error) {
        if (error.code === "auth/email-already-exists") {
            return res.status(409).json({ error: "Email is already in use." });
        }
        if (error.code === "auth/invalid-email") {
            return res.status(400).json({ error: "Invalid email address." });
        }
        res.status(500).json({ error: error.message });
    }
};

// POST /api/auth/login
const login = async (req, res) => {
    try {
        const { idToken } = req.body;

        if (!idToken) {
            return res.status(400).json({ error: "ID token is required." });
        }

        // Verify the ID token from Firebase Client SDK
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        const uid = decodedToken.uid;

        // Fetch user profile from Firestore
        const userDoc = await db.collection("users").doc(uid).get();

        if (!userDoc.exists) {
            return res.status(404).json({ error: "User profile not found." });
        }

        const userData = userDoc.data();

        res.status(200).json({
            message: "Login successful",
            user: {
                uid,
                name: userData.name,
                email: userData.email,
            },
        });
    } catch (error) {
        if (
            error.code === "auth/id-token-expired" ||
            error.code === "auth/argument-error"
        ) {
            return res.status(401).json({ error: "Invalid or expired token." });
        }
        res.status(500).json({ error: error.message });
    }
};

module.exports = { signup, login };
