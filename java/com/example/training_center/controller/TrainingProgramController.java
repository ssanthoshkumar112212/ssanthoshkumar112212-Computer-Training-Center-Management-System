package com.example.training_center.controller;

import com.example.training_center.entity.TrainingProgram;
import com.example.training_center.service.TrainingProgramService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/training-programs")
@CrossOrigin(origins = "http://localhost:5173")
public class TrainingProgramController {

    private final TrainingProgramService trainingProgramService;

    public TrainingProgramController(TrainingProgramService trainingProgramService) {
        this.trainingProgramService = trainingProgramService;
    }

    @PostMapping
    public ResponseEntity<TrainingProgram> create(@Valid @RequestBody TrainingProgram program) {
        TrainingProgram createdProgram = trainingProgramService.create(program);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdProgram);
    }

    @GetMapping
    public List<TrainingProgram> findAll() {
        return trainingProgramService.findAll();
    }

    @GetMapping("/{id}")
    public TrainingProgram findById(@PathVariable Long id) {
        return trainingProgramService.findById(id);
    }

    @PutMapping("/{id}")
    public TrainingProgram update(
            @PathVariable Long id,
            @Valid @RequestBody TrainingProgram program
    ) {
        return trainingProgramService.update(id, program);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        trainingProgramService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
