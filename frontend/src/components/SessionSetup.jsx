import { Fragment } from "react";
import {
    Box,
    Button,
    ButtonBase,
    Divider,
    ListSubheader,
    MenuItem,
    Select,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import {
    CUSTOM_TOPIC,
    DIFFICULTIES,
    QUESTION_COUNTS,
    ROLE_GROUPS,
} from "../constants/topics";

const panelSx = {
    p: 2,
    bgcolor: "#111113",
    border: "1px solid #27272a",
    borderRadius: 2,
};

const errorSx = {
    mt: 2,
    p: 1.5,
    borderRadius: 1.5,
    border: "1px solid rgba(248,113,113,0.25)",
    bgcolor: "rgba(248,113,113,0.08)",
    color: "#f87171",
    fontSize: 13,
};

const subheaderSx = {
    bgcolor: "#111113",
    color: "#71717a",
    fontSize: 11,
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.08em",
};

const countSx = (active) => ({
    px: 1.5,
    py: 0.75,
    borderRadius: 1.5,
    border: "1px solid",
    borderColor: active ? "#fafafa" : "#27272a",
    color: active ? "#fafafa" : "#a1a1aa",
    fontSize: 13,
    fontWeight: 500,
    "&:hover": { borderColor: "#3f3f46" },
});

function SessionSetup({
    role,
    onRoleChange,
    isCustom,
    customTopic,
    onCustomTopicChange,
    difficulty,
    onDifficultyChange,
    count,
    onCountChange,
    loading,
    canStart,
    onStart,
    error,
}) {
    return (
        <Box>
            <Typography
                sx={{
                    fontSize: 28,
                    fontWeight: 600,
                    letterSpacing: "-0.02em",
                    color: "#fafafa",
                }}
            >
                Practice interview
            </Typography>
            <Typography sx={{ color: "text.secondary", fontSize: 14, mt: 0.5, mb: 3 }}>
                Pick a track or enter your own topic, then get instant feedback.
            </Typography>

            <Box sx={panelSx}>
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    spacing={1.5}
                    alignItems={{ md: "center" }}
                    flexWrap="wrap"
                    useFlexGap
                >
                    <Select
                        size="small"
                        value={role}
                        onChange={(e) => onRoleChange(e.target.value)}
                        sx={{ minWidth: 220, fontSize: 14 }}
                    >
                        {ROLE_GROUPS.map((group) => (
                            <Fragment key={group.label}>
                                <ListSubheader sx={subheaderSx}>{group.label}</ListSubheader>
                                {group.topics.map((topic) => (
                                    <MenuItem key={topic} value={topic} sx={{ fontSize: 14 }}>
                                        {topic}
                                    </MenuItem>
                                ))}
                            </Fragment>
                        ))}
                        <Divider sx={{ my: 0.5, borderColor: "#27272a" }} />
                        <MenuItem value={CUSTOM_TOPIC} sx={{ fontSize: 14 }}>
                            Custom Topic...
                        </MenuItem>
                    </Select>

                    {isCustom && (
                        <TextField
                            size="small"
                            label="Custom topic"
                            placeholder='e.g. "GraphQL", "Redis", "Kafka"'
                            value={customTopic}
                            onChange={(e) => onCustomTopicChange(e.target.value)}
                            sx={{ minWidth: 200 }}
                        />
                    )}

                    <Select
                        size="small"
                        value={difficulty}
                        onChange={(e) => onDifficultyChange(e.target.value)}
                        sx={{ minWidth: 150, fontSize: 14 }}
                    >
                        {DIFFICULTIES.map((option) => (
                            <MenuItem key={option} value={option} sx={{ fontSize: 14 }}>
                                {option}
                            </MenuItem>
                        ))}
                    </Select>

                    <Stack direction="row" spacing={0.5}>
                        {QUESTION_COUNTS.map((value) => (
                            <ButtonBase
                                key={value}
                                onClick={() => onCountChange(value)}
                                sx={countSx(count === value)}
                            >
                                {value}
                            </ButtonBase>
                        ))}
                    </Stack>

                    <Button
                        variant="contained"
                        onClick={onStart}
                        disabled={loading || !canStart}
                        sx={{ ml: { md: "auto" }, px: 2.5 }}
                    >
                        {loading ? "Starting..." : "Start Session"}
                    </Button>
                </Stack>
            </Box>

            {error && <Box sx={errorSx}>{error}</Box>}
        </Box>
    );
}

export default SessionSetup;
