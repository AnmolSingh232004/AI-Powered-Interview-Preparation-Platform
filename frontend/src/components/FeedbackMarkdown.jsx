import { Box, Typography } from "@mui/material";

const renderInline = (text) =>
    text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) {
            return (
                <Box key={index} component="strong" sx={{ color: "#fafafa", fontWeight: 600 }}>
                    {part.slice(2, -2)}
                </Box>
            );
        }
        if (part.startsWith("`") && part.endsWith("`")) {
            return (
                <Box
                    key={index}
                    component="code"
                    sx={{
                        px: 0.5,
                        borderRadius: 0.75,
                        bgcolor: "#18181b",
                        border: "1px solid #27272a",
                        fontFamily: "monospace",
                        fontSize: "0.85em",
                        color: "#fafafa",
                    }}
                >
                    {part.slice(1, -1)}
                </Box>
            );
        }
        return part;
    });

function FeedbackMarkdown({ text }) {
    if (!text) return null;

    return text.split("\n").map((line, index) => {
        const value = line.trim();
        if (!value) return null;
        if (value.startsWith("## ")) {
            return (
                <Typography
                    key={index}
                    sx={{ color: "#fafafa", fontSize: 15, fontWeight: 600, mt: 2.5, mb: 0.75 }}
                >
                    {value.slice(3)}
                </Typography>
            );
        }
        if (value.startsWith("- ")) {
            return (
                <Box key={index} sx={{ display: "flex", gap: 1, mb: 0.75 }}>
                    <Box sx={{ color: "#52525b", lineHeight: 1.7 }}>•</Box>
                    <Typography sx={{ color: "#a1a1aa", fontSize: 14, lineHeight: 1.7 }}>
                        {renderInline(value.slice(2))}
                    </Typography>
                </Box>
            );
        }
        return (
            <Typography
                key={index}
                sx={{ color: "#a1a1aa", fontSize: 14, lineHeight: 1.7, mb: 0.75 }}
            >
                {renderInline(value)}
            </Typography>
        );
    });
}

export default FeedbackMarkdown;
