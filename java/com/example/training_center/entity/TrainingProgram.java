package com.example.training_center.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

@Entity
@Table(name = "training_programs")
public class TrainingProgram {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long programId;

    @NotBlank(message = "Program name is required")
    @Column(nullable = false)
    private String programName;

    @NotBlank(message = "Technology is required")
    @Column(nullable = false)
    private String technology;

    @NotBlank(message = "Course level is required")
    @Column(nullable = false)
    private String courseLevel;

    @NotNull(message = "Duration in weeks is required")
    @Positive(message = "Duration in weeks must be positive")
    @Column(nullable = false)
    private Integer durationWeeks;

    @NotNull(message = "Total hours is required")
    @Positive(message = "Total hours must be positive")
    @Column(nullable = false)
    private Integer totalHours;

    @NotNull(message = "Course fee is required")
    @DecimalMin(value = "0.0", message = "Course fee must be zero or greater")
    @Column(nullable = false)
    private Double courseFee;

    @NotBlank(message = "Trainer name is required")
    @Column(nullable = false)
    private String trainerName;

    @NotNull(message = "Program status is required")
    @Column(nullable = false)
    private Boolean programStatus;

    public TrainingProgram() {
    }

    public Long getProgramId() {
        return programId;
    }

    public void setProgramId(Long programId) {
        this.programId = programId;
    }

    public String getProgramName() {
        return programName;
    }

    public void setProgramName(String programName) {
        this.programName = programName;
    }

    public String getTechnology() {
        return technology;
    }

    public void setTechnology(String technology) {
        this.technology = technology;
    }

    public String getCourseLevel() {
        return courseLevel;
    }

    public void setCourseLevel(String courseLevel) {
        this.courseLevel = courseLevel;
    }

    public Integer getDurationWeeks() {
        return durationWeeks;
    }

    public void setDurationWeeks(Integer durationWeeks) {
        this.durationWeeks = durationWeeks;
    }

    public Integer getTotalHours() {
        return totalHours;
    }

    public void setTotalHours(Integer totalHours) {
        this.totalHours = totalHours;
    }

    public Double getCourseFee() {
        return courseFee;
    }

    public void setCourseFee(Double courseFee) {
        this.courseFee = courseFee;
    }

    public String getTrainerName() {
        return trainerName;
    }

    public void setTrainerName(String trainerName) {
        this.trainerName = trainerName;
    }

    public Boolean getProgramStatus() {
        return programStatus;
    }

    public void setProgramStatus(Boolean programStatus) {
        this.programStatus = programStatus;
    }
}
