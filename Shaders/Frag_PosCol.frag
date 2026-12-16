#version 430

// per-fragment attributes coming in from the pipeline
in vec3 color;

// output value - the color of the fragment
out vec4 outputColor;

void main()
{
	outputColor = vec4( color, 1.0 );
}